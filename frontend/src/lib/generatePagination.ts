export type PaginationItemType = "page" | "ellipsis";
export const PAGINATION_PAGE: PaginationItemType = "page";
export const PAGINATION_ELLIPSIS_TYPE: PaginationItemType = "ellipsis";

export type PaginationSymbol = "...";
const PAGINATION_ELLIPSIS: PaginationSymbol = "...";

export type PaginationItem = {
  type: PaginationItemType;
  value: number | PaginationSymbol;
  isCurrent: boolean;
};

export type PaginationConfig = {
  maxItems: 7 | 9 | 11;
};

export function generatePagination(
  current: number,
  total: number,
  config: PaginationConfig = { maxItems: 9 },
): PaginationItem[] {
  const { maxItems } = config;
  if (current < 1 || current > total || total < 1) {
    throw new Error("Invalid pagination parameters");
  }
  if (total <= maxItems) {
    return Array.from({ length: total }, (_, i) => ({
      type: PAGINATION_PAGE,
      value: i + 1,
      isCurrent: i + 1 === current,
    }));
  }
  const items: PaginationItem[] = [];
  const sideItemCount = maxItems === 7 ? 3 : maxItems === 9 ? 4 : 5;
  const middleItemCount = maxItems === 7 ? 3 : maxItems === 9 ? 5 : 7;
  const leftThreshold = sideItemCount;
  const rightThreshold = total - sideItemCount + 1;
  if (current < leftThreshold) {
    for (let i = 1; i <= sideItemCount; i++) {
      items.push({
        type: PAGINATION_PAGE,
        value: i,
        isCurrent: i === current,
      });
    }
    items.push({
      type: PAGINATION_ELLIPSIS_TYPE,
      value: PAGINATION_ELLIPSIS,
      isCurrent: false,
    });
    for (let i = total - sideItemCount + 1; i <= total; i++) {
      items.push({
        type: PAGINATION_PAGE,
        value: i,
        isCurrent: i === current,
      });
    }
  } else if (current === leftThreshold) {
    const firstBlockCount = sideItemCount + 1;
    const lastBlockCount = sideItemCount - 1;
    for (let i = 1; i <= firstBlockCount; i++) {
      items.push({
        type: PAGINATION_PAGE,
        value: i,
        isCurrent: i === current,
      });
    }
    items.push({
      type: PAGINATION_ELLIPSIS_TYPE,
      value: PAGINATION_ELLIPSIS,
      isCurrent: false,
    });
    for (let i = total - lastBlockCount + 1; i <= total; i++) {
      items.push({
        type: PAGINATION_PAGE,
        value: i,
        isCurrent: i === current,
      });
    }
  } else if (current > rightThreshold) {
    for (let i = 1; i <= sideItemCount; i++) {
      items.push({
        type: PAGINATION_PAGE,
        value: i,
        isCurrent: i === current,
      });
    }
    items.push({
      type: PAGINATION_ELLIPSIS_TYPE,
      value: PAGINATION_ELLIPSIS,
      isCurrent: false,
    });
    for (let i = total - sideItemCount + 1; i <= total; i++) {
      items.push({
        type: PAGINATION_PAGE,
        value: i,
        isCurrent: i === current,
      });
    }
  } else if (current === rightThreshold) {
    const lastBlockCount = sideItemCount + 1;
    const firstBlockCount = sideItemCount - 1;
    for (let i = 1; i <= firstBlockCount; i++) {
      items.push({
        type: PAGINATION_PAGE,
        value: i,
        isCurrent: i === current,
      });
    }
    items.push({
      type: PAGINATION_ELLIPSIS_TYPE,
      value: PAGINATION_ELLIPSIS,
      isCurrent: false,
    });
    for (let i = total - lastBlockCount + 1; i <= total; i++) {
      items.push({
        type: PAGINATION_PAGE,
        value: i,
        isCurrent: i === current,
      });
    }
  } else {
    items.push({
      type: PAGINATION_PAGE,
      value: 1,
      isCurrent: current === 1,
    });
    items.push({
      type: PAGINATION_ELLIPSIS_TYPE,
      value: PAGINATION_ELLIPSIS,
      isCurrent: false,
    });
    const middleStart = current - Math.floor(middleItemCount / 2);
    const middleEnd = current + Math.floor(middleItemCount / 2);
    for (let i = middleStart; i <= middleEnd; i++) {
      items.push({
        type: PAGINATION_PAGE,
        value: i,
        isCurrent: i === current,
      });
    }
    items.push({
      type: PAGINATION_ELLIPSIS_TYPE,
      value: PAGINATION_ELLIPSIS,
      isCurrent: false,
    });
    items.push({
      type: PAGINATION_PAGE,
      value: total,
      isCurrent: current === total,
    });
  }
  return items;
}
