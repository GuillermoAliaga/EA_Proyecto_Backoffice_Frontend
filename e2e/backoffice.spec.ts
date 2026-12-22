import { expect, test } from '@playwright/test';

const ADMIN_EMAIL = process.env.E2E_ADMIN_EMAIL || 'admin@backoffice.com';
const ADMIN_PASSWORD = process.env.E2E_ADMIN_PASSWORD || 'admin123';

test.describe('E2E — Angular Backoffice (Admin Auth & Users CRUD)', () => {
  test('redirige a /login al intentar abrir /users sin sesión', async ({ page }) => {
    await page.goto('/users');

    await expect(page).toHaveURL(/\/login(\?|$)/);
    await expect(page.getByRole('heading', { name: 'Iniciar sesión' })).toBeVisible();
  });

  test('muestra error al intentar acceder con credenciales inválidas', async ({ page }) => {
    await page.goto('/login');

    await page.locator('input[formControlName="email"]').fill('fake-admin@example.com');
    await page.locator('input[formControlName="password"]').fill('wrongpass');
    await page.getByRole('button', { name: 'Entrar' }).click();

    await expect(page.locator('p.alert')).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);
  });

  test('flujo completo ADMIN: login -> crear usuario -> verificar persistencia -> logout', async ({ page }) => {
    const uniqueId = Date.now();
    const newUserName = `E2E Backoffice ${uniqueId}`;
    const newUserEmail = `e2e.bo.${uniqueId}@example.com`;

    // 1. Login como administrador
    await page.goto('/login');
    await page.locator('input[formControlName="email"]').fill(ADMIN_EMAIL);
    await page.locator('input[formControlName="password"]').fill(ADMIN_PASSWORD);
    await page.getByRole('button', { name: 'Entrar' }).click();

    await expect(page.getByRole('heading', { name: 'Panel de Administración' })).toBeVisible();

    // 2. Ir al formulario de creación de usuario
    await page.goto('/users/new');
    await expect(page.getByRole('heading', { name: 'Nuevo usuario' })).toBeVisible();

    await page.locator('input[formControlName="name"]').fill(newUserName);
    await page.locator('input[formControlName="email"]').fill(newUserEmail);
    await page.locator('select[formControlName="role"]').selectOption('USER');
    await page.locator('input[formControlName="password"]').fill('Password123!');
    await page.getByRole('button', { name: 'Guardar' }).click();

    // 3. Verificar redirección a /users y que el usuario creado aparece en la tabla
    await expect(page).toHaveURL(/\/users$/);
    await expect(page.getByText(newUserEmail)).toBeVisible();

    // 4. Recargar y comprobar que la sesión y los datos persisten
    await page.reload();
    await expect(page).toHaveURL(/\/users$/);
    await expect(page.getByText(newUserEmail)).toBeVisible();

    // 5. Cerrar sesión
    await page.getByRole('button', { name: 'Cerrar sesión' }).click();
    await expect(page).toHaveURL(/\/login$/);
  });
});
