import express from 'express';
import cors from 'cors';
import { familyRouter } from './routes/family.router';
import { loadAncestors } from './data/data.service';

const app = express();
const port = 3001;

app.use(cors());
app.use(express.json());

app.use('/items', familyRouter);

loadAncestors();

app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});
