
import {
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
  Chart
} from 'chart.js';

import { CHART } from './palette';

Chart.register(
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend
);

Chart.defaults.color = CHART.text;
Chart.defaults.borderColor = CHART.grid;
