import { CATEGORIES } from '../data/mockProducts';

export const CATEGORY_COLORS = {
  sembako: '#FFE600',
  bumbu: '#00F0FF',
  minuman: '#A3E635',
  rumah: '#FF69B4',
  instan: '#FF5C00',
  lainnya: '#C084FC',
};

export function parseNumeric(val) {
  if (typeof val === 'number') {
    if (isNaN(val)) {
      return 0;
    } else {
      return val;
    }
  } else if (typeof val === 'string') {
    const cleaned = val.replace(/[^0-9.-]/g, '');
    const parsed = parseFloat(cleaned);
    if (isNaN(parsed)) {
      return 0;
    } else {
      return parsed;
    }
  } else {
    return 0;
  }
}

export function formatShortDate(timestamp) {
  if (!timestamp) {
    const now = new Date();
    return `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}`;
  } else {
    try {
      const d = new Date(timestamp);
      if (isNaN(d.getTime())) {
        return 'Hari Ini';
      } else {
        const day = String(d.getDate()).padStart(2, '0');
        const month = String(d.getMonth() + 1).padStart(2, '0');
        return `${day}/${month}`;
      }
    } catch (e) {
      return 'Hari Ini';
    }
  }
}

function findDateIndex(list, targetDate, index = 0) {
  if (!list) {
    return -1;
  } else if (index >= list.length) {
    return -1;
  } else if (list[index].date === targetDate) {
    return index;
  } else {
    return findDateIndex(list, targetDate, index + 1);
  }
}

function updateDateEntry(list, index, addedRevenue, targetIndex = 0, accumulator = []) {
  if (!list || targetIndex >= list.length) {
    return accumulator;
  } else {
    const current = list[targetIndex];
    if (targetIndex === index) {
      return updateDateEntry(list, index, addedRevenue, targetIndex + 1, [
        ...accumulator,
        {
          ...current,
          revenue: current.revenue + addedRevenue,
          ordersCount: current.ordersCount + 1,
        },
      ]);
    } else {
      return updateDateEntry(list, index, addedRevenue, targetIndex + 1, [
        ...accumulator,
        current,
      ]);
    }
  }
}

export function aggregateDailyRevenue(orders, index = 0, accumulator = []) {
  if (!orders) {
    return [];
  } else if (!Array.isArray(orders)) {
    return [];
  } else if (index >= orders.length) {
    if (accumulator.length === 0) {
      const today = formatShortDate(new Date().toISOString());
      return [
        { date: today, revenue: 0, ordersCount: 0 },
      ];
    } else {
      return accumulator;
    }
  } else {
    const order = orders[index];
    const isValid = order && order.status !== 'cancelled';
    const rawVal = order && order.total_price != null ? order.total_price : 0;
    const orderTotal = parseNumeric(rawVal);

    if (isValid && orderTotal >= 0) {
      const dateKey = formatShortDate(order.created_at);
      const existingIdx = findDateIndex(accumulator, dateKey);

      if (existingIdx !== -1) {
        const updatedList = updateDateEntry(accumulator, existingIdx, orderTotal);
        return aggregateDailyRevenue(orders, index + 1, updatedList);
      } else {
        const newEntry = {
          date: dateKey,
          revenue: orderTotal,
          ordersCount: 1,
        };
        return aggregateDailyRevenue(orders, index + 1, [...accumulator, newEntry]);
      }
    } else {
      return aggregateDailyRevenue(orders, index + 1, accumulator);
    }
  }
}

function countProductsForCategory(products, categoryId, index = 0, currentCount = 0) {
  if (!products) {
    return 0;
  } else if (!Array.isArray(products)) {
    return 0;
  } else if (index >= products.length) {
    return currentCount;
  } else {
    const p = products[index];
    if (p && p.category === categoryId) {
      return countProductsForCategory(products, categoryId, index + 1, currentCount + 1);
    } else {
      return countProductsForCategory(products, categoryId, index + 1, currentCount);
    }
  }
}

export function aggregateCategoryDistribution(products, categoriesList = CATEGORIES, catIndex = 0, accumulator = []) {
  if (!categoriesList || !Array.isArray(categoriesList)) {
    return [];
  } else if (catIndex >= categoriesList.length) {
    return accumulator;
  } else {
    const category = categoriesList[catIndex];
    
    if (category.id === 'all') {
      return aggregateCategoryDistribution(products, categoriesList, catIndex + 1, accumulator);
    } else {
      const count = countProductsForCategory(products, category.id);
      const color = CATEGORY_COLORS[category.id] || '#000000';

      const entry = {
        name: category.name || category.label || category.id,
        categoryId: category.id,
        count: count,
        value: count,
        fill: color,
      };

      return aggregateCategoryDistribution(products, categoriesList, catIndex + 1, [
        ...accumulator,
        entry,
      ]);
    }
  }
}
