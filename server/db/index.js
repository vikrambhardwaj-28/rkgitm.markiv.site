const { MongoRepository } = require('./mongo');
const { SqlRepository } = require('./sql');

function createDatabaseRepository() {
  const mongoUri = (process.env.MONGODB_URI || '').trim();
  const dbUrl = (process.env.DATABASE_URL || '').trim();
  const explicit = (process.env.DB_DIALECT || '').trim().toLowerCase();

  const effectiveMongo = mongoUri || (dbUrl.startsWith('mongodb://') || dbUrl.startsWith('mongodb+srv://') ? dbUrl : '');
  if (effectiveMongo || explicit === 'mongodb') {
    if (!effectiveMongo) {
      throw new Error('DB_DIALECT is set to mongodb, but MONGODB_URI (or DATABASE_URL) is empty.');
    }
    return new MongoRepository(effectiveMongo, process.env.MONGODB_DB_NAME || 'rkgitm_erp');
  }

  if (dbUrl.startsWith('postgres://') || dbUrl.startsWith('postgresql://') || explicit === 'postgres') {
    return new SqlRepository('postgres', dbUrl);
  }
  if (dbUrl.startsWith('mysql://') || explicit === 'mysql') {
    return new SqlRepository('mysql', dbUrl);
  }
  return new SqlRepository('sqlite', '');
}

module.exports = { createDatabaseRepository };
