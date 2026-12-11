import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

const productApiUrl =
  import.meta.env.VITE_PRODUCT_API_URL || 'http://localhost:3001'

export const productsApi = createApi({
  reducerPath: 'productsApi',
  baseQuery: fetchBaseQuery({
    baseUrl: import.meta.env.VITE_API_URL || 'http://localhost:3000',
    credentials: 'include',
  }),
  tagTypes: ['CurrentUser'],
  endpoints: (builder) => ({
    getProducts: builder.query({
      query: (search = '') => {
        const searchTerm = search.trim()
        console.log({searchTerm})
        return searchTerm
          ? `${productApiUrl}/products?search=${encodeURIComponent(searchTerm)}`
          : `${productApiUrl}/products`
      },
    }),
    getProduct: builder.query({
      query: (id) => `${productApiUrl}/products/${id}`,
    }),
    signUp: builder.mutation({
      query: (body) => ({
        url: 'auth/signup',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['CurrentUser'],
    }),
    login: builder.mutation({
      query: (body) => ({
        url: 'auth/login',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['CurrentUser'],
    }),
    createOrder: builder.mutation({
      query: (body) => ({
        url: 'orders',
        method: 'POST',
        body,
      }),
    }),
    logout: builder.mutation({
      query: () => ({
        url: 'auth/logout',
        method: 'POST',
      }),
      invalidatesTags: ['CurrentUser'],
    }),
    getCurrentUser: builder.query({
      query: () => 'auth/me',
      providesTags: ['CurrentUser'],
    }),
  }),
})

export const {
  useGetProductsQuery,
  useGetProductQuery,
  useGetCurrentUserQuery,
  useCreateOrderMutation,
  useLoginMutation,
  useLogoutMutation,
  useSignUpMutation,
} = productsApi
