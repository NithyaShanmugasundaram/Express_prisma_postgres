import { expect, test } from '@playwright/test'

const products = [
  {
    id: '00000000-0000-4000-8000-000000000001',
    name: 'Everyday Ceramic Mug',
    description: 'A mug for coffee or tea.',
    price: '14.99',
    imageUrl: null,
  },
  {
    id: '00000000-0000-4000-8000-000000000002',
    name: 'Minimal Desk Lamp',
    description: 'A compact lamp for a workspace.',
    price: '39.95',
    imageUrl: null,
  },
]

test.beforeEach(async ({ page }) => {
  await page.route('http://localhost:3001/products**', async (route) => {
    const requestUrl = new URL(route.request().url())
    const searchTerm = requestUrl.searchParams.get('search')?.trim().toLowerCase() || ''
    const results = products.filter((product) => {
      const searchableText = `${product.name} ${product.description}`.toLowerCase()
      return !searchTerm || searchableText.includes(searchTerm)
    })

    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      headers: {
        'access-control-allow-origin': 'http://127.0.0.1:4173',
        'access-control-allow-credentials': 'true',
      },
      body: JSON.stringify(results),
    })
  })
})

test('searches products by name and description', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Everyday Ceramic Mug' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Minimal Desk Lamp' })).toBeVisible()

  await page.getByLabel('Search products').fill('lamp')
  await page.getByRole('button', { name: 'Search' }).click()
  await expect(page.getByRole('heading', { name: 'Minimal Desk Lamp' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Everyday Ceramic Mug' })).toHaveCount(0)

  await page.getByLabel('Search products').fill('coffee')
  await page.getByRole('button', { name: 'Search' }).click()
  await expect(page.getByRole('heading', { name: 'Everyday Ceramic Mug' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Minimal Desk Lamp' })).toHaveCount(0)
})

test('shows an empty state and clears the search', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('Search products').fill('not-a-product')
  await page.getByRole('button', { name: 'Search' }).click()
  await expect(page.getByText('No products found for "not-a-product".')).toBeVisible()

  await page.getByRole('button', { name: 'Clear' }).click()
  await expect(page.getByRole('heading', { name: 'Everyday Ceramic Mug' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Minimal Desk Lamp' })).toBeVisible()
})
