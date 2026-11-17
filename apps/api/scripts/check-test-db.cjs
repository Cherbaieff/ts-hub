const { DATABASE_URL, NODE_ENV } = process.env;

if (NODE_ENV !== 'test' || !DATABASE_URL) {
  console.error('Invalid test environment');
  process.exit(1);
}

const url = new URL(DATABASE_URL);

if (
  url.hostname !== '127.0.0.1' ||
  url.port !== '5436' ||
  url.pathname !== '/translation_hub_test'
) {
  console.error('Refusing to run against a non-test database');
  process.exit(1);
}

console.log('Test database URL verified');