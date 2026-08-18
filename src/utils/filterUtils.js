export function recursiveFilter(
  productsArray,
  index = 0,
  searchKeyword = '',
  category = 'all',
  resultList = []
) {
  if (!productsArray) {
    return [];
  } else if (!Array.isArray(productsArray)) {
    return [];
  } else if (index >= productsArray.length) {
    return resultList;
  } else {
    const item = productsArray[index];

    let isActive = false;
    if (item.status === 'active') {
      isActive = true;
    } else if (item.status === undefined) {
      isActive = true;
    } else {
      isActive = false;
    }

    let isCategoryMatch = false;
    if (!category) {
      isCategoryMatch = true;
    } else if (category === 'all') {
      isCategoryMatch = true;
    } else if (item.category === category) {
      isCategoryMatch = true;
    } else {
      isCategoryMatch = false;
    }

    let isSearchMatch = true;
    if (searchKeyword && typeof searchKeyword === 'string' && searchKeyword.trim().length > 0) {
      const q = searchKeyword.toLowerCase().trim();
      const nameMatch = item.name ? item.name.toLowerCase().includes(q) : false;
      const descMatch = item.description ? item.description.toLowerCase().includes(q) : false;
      const catMatch = item.categoryLabel ? item.categoryLabel.toLowerCase().includes(q) : false;
      const unitMatch = item.unit ? item.unit.toLowerCase().includes(q) : false;

      if (nameMatch) {
        isSearchMatch = true;
      } else if (descMatch) {
        isSearchMatch = true;
      } else if (catMatch) {
        isSearchMatch = true;
      } else if (unitMatch) {
        isSearchMatch = true;
      } else {
        isSearchMatch = false;
      }
    } else {
      isSearchMatch = true;
    }

    if (isActive && isCategoryMatch && isSearchMatch) {
      return recursiveFilter(productsArray, index + 1, searchKeyword, category, [
        ...resultList,
        item,
      ]);
    } else {
      return recursiveFilter(productsArray, index + 1, searchKeyword, category, resultList);
    }
  }
}

export function recursiveFindItem(items, targetId, index = 0) {
  if (!items) {
    return null;
  } else if (!Array.isArray(items)) {
    return null;
  } else if (index >= items.length) {
    return null;
  } else {
    const current = items[index];
    if (current && (current.id === targetId || current.order_number === targetId)) {
      return current;
    } else {
      return recursiveFindItem(items, targetId, index + 1);
    }
  }
}
