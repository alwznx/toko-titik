import { supabase, isSupabaseConfigured } from '../lib/supabase';

function deductSingleProductStock(list, targetIdentifier, qtyToDeduct, pIndex = 0, acc = []) {
  if (!list) {
    return [];
  } else if (!Array.isArray(list)) {
    return [];
  } else if (pIndex >= list.length) {
    return acc;
  } else {
    const prod = list[pIndex];
    const isMatch = prod.id === targetIdentifier || prod.name === targetIdentifier;

    if (isMatch) {
      const currentStock = typeof prod.stock === 'number' ? prod.stock : 0;
      const nextStock = currentStock - qtyToDeduct > 0 ? currentStock - qtyToDeduct : 0;

      return deductSingleProductStock(list, targetIdentifier, qtyToDeduct, pIndex + 1, [
        ...acc,
        { ...prod, stock: nextStock },
      ]);
    } else {
      return deductSingleProductStock(list, targetIdentifier, qtyToDeduct, pIndex + 1, [
        ...acc,
        prod,
      ]);
    }
  }
}

function restoreSingleProductStock(list, targetIdentifier, qtyToAdd, pIndex = 0, acc = []) {
  if (!list) {
    return [];
  } else if (!Array.isArray(list)) {
    return [];
  } else if (pIndex >= list.length) {
    return acc;
  } else {
    const prod = list[pIndex];
    const isMatch = prod.id === targetIdentifier || prod.name === targetIdentifier;

    if (isMatch) {
      const currentStock = typeof prod.stock === 'number' ? prod.stock : 0;
      const nextStock = currentStock + qtyToAdd;

      return restoreSingleProductStock(list, targetIdentifier, qtyToAdd, pIndex + 1, [
        ...acc,
        { ...prod, stock: nextStock },
      ]);
    } else {
      return restoreSingleProductStock(list, targetIdentifier, qtyToAdd, pIndex + 1, [
        ...acc,
        prod,
      ]);
    }
  }
}

export function applyLocalStockDeduction(currentProducts, orderItems, itemIndex = 0) {
  if (!orderItems) {
    return currentProducts;
  } else if (!Array.isArray(orderItems)) {
    return currentProducts;
  } else if (itemIndex >= orderItems.length) {
    return currentProducts;
  } else {
    const item = orderItems[itemIndex];
    if (item && item.quantity && item.quantity > 0) {
      const targetIdentifier = item.id ? item.id : item.name;
      const updatedList = deductSingleProductStock(
        currentProducts,
        targetIdentifier,
        item.quantity,
        0,
        []
      );
      return applyLocalStockDeduction(updatedList, orderItems, itemIndex + 1);
    } else {
      return applyLocalStockDeduction(currentProducts, orderItems, itemIndex + 1);
    }
  }
}

export function applyLocalStockRestoration(currentProducts, orderItems, itemIndex = 0) {
  if (!orderItems) {
    return currentProducts;
  } else if (!Array.isArray(orderItems)) {
    return currentProducts;
  } else if (itemIndex >= orderItems.length) {
    return currentProducts;
  } else {
    const item = orderItems[itemIndex];
    if (item && item.quantity && item.quantity > 0) {
      const targetIdentifier = item.id ? item.id : item.name;
      const updatedList = restoreSingleProductStock(
        currentProducts,
        targetIdentifier,
        item.quantity,
        0,
        []
      );
      return applyLocalStockRestoration(updatedList, orderItems, itemIndex + 1);
    } else {
      return applyLocalStockRestoration(currentProducts, orderItems, itemIndex + 1);
    }
  }
}

export async function recursiveDeductStock(orderItems, index = 0, errorsAcc = []) {
  if (!isSupabaseConfigured()) {
    return { success: true, processed: 0, errors: [] };
  } else if (!orderItems) {
    return { success: true, processed: 0, errors: errorsAcc };
  } else if (!Array.isArray(orderItems)) {
    return { success: true, processed: 0, errors: errorsAcc };
  } else if (index >= orderItems.length) {
    return {
      success: errorsAcc.length === 0,
      processed: index,
      errors: errorsAcc,
    };
  } else {
    const item = orderItems[index];

    if (item && item.quantity && item.quantity > 0) {
      try {
        let query = supabase.from('products').select('id, name, stock');

        if (item.id) {
          query = query.eq('id', item.id);
        } else if (item.name) {
          query = query.eq('name', item.name);
        }

        const { data, error } = await query.limit(1);

        if (error) {
          console.error(`Stock fetch error for item [${item.name}]:`, error);
          return recursiveDeductStock(orderItems, index + 1, [
            ...errorsAcc,
            `Gagal mengambil data produk ${item.name}`,
          ]);
        } else if (data && data.length > 0) {
          const product = data[0];
          const currentStock = typeof product.stock === 'number' ? product.stock : 0;
          const newStock = currentStock - item.quantity > 0 ? currentStock - item.quantity : 0;

          const { error: updateError } = await supabase
            .from('products')
            .update({
              stock: newStock,
              updated_at: new Date().toISOString(),
            })
            .eq('id', product.id);

          if (updateError) {
            console.error(`Stock update error for [${product.name}]:`, updateError);
            return recursiveDeductStock(orderItems, index + 1, [
              ...errorsAcc,
              `Gagal kurangi stok ${product.name}`,
            ]);
          } else {
            return recursiveDeductStock(orderItems, index + 1, errorsAcc);
          }
        } else {
          return recursiveDeductStock(orderItems, index + 1, errorsAcc);
        }
      } catch (err) {
        console.error('Exception during stock deduction:', err);
        return recursiveDeductStock(orderItems, index + 1, [
          ...errorsAcc,
          String(err.message || err),
        ]);
      }
    } else {
      return recursiveDeductStock(orderItems, index + 1, errorsAcc);
    }
  }
}

export async function recursiveRestoreStock(orderItems, index = 0, errorsAcc = []) {
  if (!isSupabaseConfigured()) {
    return { success: true, processed: 0, errors: [] };
  } else if (!orderItems) {
    return { success: true, processed: 0, errors: errorsAcc };
  } else if (!Array.isArray(orderItems)) {
    return { success: true, processed: 0, errors: errorsAcc };
  } else if (index >= orderItems.length) {
    return {
      success: errorsAcc.length === 0,
      processed: index,
      errors: errorsAcc,
    };
  } else {
    const item = orderItems[index];

    if (item && item.quantity && item.quantity > 0) {
      try {
        let query = supabase.from('products').select('id, name, stock');

        if (item.id) {
          query = query.eq('id', item.id);
        } else if (item.name) {
          query = query.eq('name', item.name);
        }

        const { data, error } = await query.limit(1);

        if (error) {
          console.error(`Stock fetch error for restoration [${item.name}]:`, error);
          return recursiveRestoreStock(orderItems, index + 1, [
            ...errorsAcc,
            `Gagal mengambil data produk ${item.name}`,
          ]);
        } else if (data && data.length > 0) {
          const product = data[0];
          const currentStock = typeof product.stock === 'number' ? product.stock : 0;
          const newStock = currentStock + item.quantity;

          const { error: updateError } = await supabase
            .from('products')
            .update({
              stock: newStock,
              updated_at: new Date().toISOString(),
            })
            .eq('id', product.id);

          if (updateError) {
            console.error(`Stock restore error for [${product.name}]:`, updateError);
            return recursiveRestoreStock(orderItems, index + 1, [
              ...errorsAcc,
              `Gagal kembalikan stok ${product.name}`,
            ]);
          } else {
            return recursiveRestoreStock(orderItems, index + 1, errorsAcc);
          }
        } else {
          return recursiveRestoreStock(orderItems, index + 1, errorsAcc);
        }
      } catch (err) {
        console.error('Exception during stock restoration:', err);
        return recursiveRestoreStock(orderItems, index + 1, [
          ...errorsAcc,
          String(err.message || err),
        ]);
      }
    } else {
      return recursiveRestoreStock(orderItems, index + 1, errorsAcc);
    }
  }
}

export const syncOrderStockToDatabase = recursiveDeductStock;
