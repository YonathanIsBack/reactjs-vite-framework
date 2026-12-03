const RoutePath = {
  LOGIN: '/login',
  HOME: '/category',
  CATEGORY: '/category',
  CATEGORY_NEW: '/category/form',
  CATEGORY_DETAIL: (id: string | number) => `/category/${id}`,
  CATEGORY_EDIT: (id: string | number) => `/category/${id}/edit`,
  USER: '/user',
  USER_DETAIL: (id: string | number) => `/user/${id}`,
} as const;

export default RoutePath;
