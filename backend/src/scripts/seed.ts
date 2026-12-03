import { repositories, reset } from '../repositories';

// In-memory data lives only inside the server process, so this script is a sanity check
// that the seed data loads. The server calls reset() itself on startup.
(async () => {
  await reset();
  console.log('Seed data loaded:', {
    users: (await repositories.users.findAll()).length,
    customers: (await repositories.customers.findAll()).length,
    products: (await repositories.products.findAll()).length,
    orders: (await repositories.orders.findAll()).length,
  });
})();
