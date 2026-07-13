
import { app } from './app.js';
import connectDB from './config/db.js';
import env from './config/env.js';



const PORT =env.PORT!;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`🚀 Server running in ${process.env.NODE_ENV} mode on port${PORT}`);
  });
};

startServer();