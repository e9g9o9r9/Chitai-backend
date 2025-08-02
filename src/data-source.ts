import { DataSource } from 'typeorm';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: 'localhost',
  port: 5432,
  username: 'postgres',
  password: 'admin',
  database: 'chitai',
  entities: [__dirname + '/../**/*.entity{.ts,.js}'],  // Укажите все ваши сущности
  synchronize: false,   // В продакшене должно быть false!
  migrations: ['migrations/*.ts'],
});