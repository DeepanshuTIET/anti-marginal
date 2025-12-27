# Anti-Martingale Strategy Optimizer

A powerful React + TypeScript application that helps you optimize your trading strategy using the Anti-Martingale approach. Enter your P&L data and find the optimal trading parameters in seconds!

![React](https://img.shields.io/badge/React-18.2.0-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-4.9.5-blue)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.3.6-38bdf8)

## 📖 What is Anti-Martingale Strategy?

The Anti-Martingale strategy is a position sizing method where you:
- **Increase** position size after wins (to compound gains)
- **Decrease** position size after losses (to protect capital)

This optimizer helps you find the optimal parameters for your specific trading data.

## 🚀 Features

- ⚡ **Fast Optimization**: Find the best strategy in 2-3 seconds
- 📊 **Interactive Charts**: Visualize capital growth with beautiful Recharts
- 📈 **Trade-by-Trade Analysis**: Compare optimized vs non-optimized strategies
- 💾 **Custom P&L Input**: Enter your own trading data (comma, space, or line-separated)
- 🔄 **Real-time Updates**: Adjust parameters with sliders and see results instantly
- 🎯 **Top 10 Configurations**: View and apply the best performing strategies
- 📱 **Responsive Design**: Works on desktop, tablet, and mobile devices

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v14 or higher, LTS version recommended) - [Download here](https://nodejs.org/)
- **npm** (comes with Node.js) or **yarn**

Verify installation:
```bash
node --version
npm --version
```

## 🛠️ Installation

1. **Clone or download this repository**

2. **Navigate to the project directory:**
   ```bash
   cd anti-marginal
   ```

3. **Install dependencies:**
   ```bash
   npm install
   ```

   This will install:
   - React 18.2.0 and React DOM
   - TypeScript 4.9.5
   - Recharts 2.10.3 (for charts)
   - Lucide React 0.294.0 (for icons)
   - Tailwind CSS 3.3.6 (for styling)
   - PostCSS and Autoprefixer

## 🎯 Running the Application

### Development Mode

Start the development server:

```bash
npm start
```

This will:
- Start the development server on `http://localhost:3000`
- Automatically open your browser
- Enable hot-reload (changes reflect immediately)

### Production Build

To create an optimized production build:

```bash
npm run build
```

This creates a `build` folder with optimized files ready for deployment.

### Run Production Build Locally

After building, you can test the production build:

```bash
npm install -g serve
serve -s build
```

## 📁 Project Structure

```
anti-marginal/
├── node_modules/          # Dependencies (auto-generated)
├── public/                # Public assets
│   └── index.html         # HTML template
├── src/                   # Source code
│   ├── App.tsx           # Main React component
│   ├── App.css           # Component-specific styles
│   ├── index.tsx         # React entry point
│   └── index.css         # Global styles with Tailwind directives
├── package.json          # Dependencies and scripts
├── tsconfig.json         # TypeScript configuration
├── tailwind.config.js    # Tailwind CSS configuration
├── postcss.config.js     # PostCSS configuration
├── .gitignore           # Git ignore rules
└── README.md            # This file
```

## 📝 Usage Guide

### 1. Enter Your Trading Data

Click the **"Enter Your Data"** button and paste your P&L values:

**Supported Formats:**
- Comma-separated: `-20, 20, 20, -20, 20`
- Space-separated: `-20 20 20 -20 20`
- One per line:
  ```
  -20
  20
  20
  -20
  20
  ```

**Format Rules:**
- Use **positive numbers** for wins: `20`, `+20`, `50`
- Use **negative numbers** for losses: `-20`, `-30`
- The app automatically parses and validates your input

### 2. Adjust Strategy Parameters

Use the sliders in the **Strategy Parameters** panel to adjust:

- **Win Multiplier** (1.1x - 3.0x): How much to increase position after a win
- **Max Multiplier** (2x - 20x): Maximum position size multiplier
- **Loss Reduction** (0.5x - 1.0x): Position size after a loss
- **Profit Lock** (0% - 50%): Percentage of profit to lock in
- **Win Bonus** (0% - 50%): Extra multiplier bonus after 3+ consecutive wins

Click **"Update Charts"** to see results with your current settings.

### 3. Find Optimal Strategy

Click the **"Find Best Strategy"** button to:
- Test hundreds of parameter combinations
- Find the configuration that maximizes profit
- Display the top 10 best strategies
- Automatically apply the best configuration

**Optimization Process:**
- Tests 5 win multipliers × 5 max multipliers × 3 loss reductions × 3 profit locks × 3 win bonuses
- Total: ~675 combinations tested in 2-3 seconds
- Results sorted by total profit

### 4. View Results

**Capital Growth Chart:**
- Line chart comparing optimized vs non-optimized capital over time
- Interactive tooltips showing exact values

**Trade-by-Trade Comparison:**
- Detailed table showing each trade
- Compare position sizes, profits, and capital for both strategies
- Toggle between "Last 20 trades" and "All trades"

**Statistics Cards:**
- Final capital for both strategies
- Total profit/loss
- Improvement amount

## 🎨 Technologies Used

- **React 18.2.0** - Modern UI framework with hooks
- **TypeScript 4.9.5** - Type-safe JavaScript
- **Tailwind CSS 3.3.6** - Utility-first CSS framework
- **Recharts 2.10.3** - Composable charting library
- **Lucide React 0.294.0** - Beautiful icon library
- **Create React App** - Build tooling and development server

## 🔧 Troubleshooting

### Module not found errors:
```bash
npm install --force
```

Or reinstall specific packages:
```bash
npm install recharts lucide-react tailwindcss autoprefixer postcss --save
```

### Port 3000 already in use:

**Windows (PowerShell):**
```bash
$env:PORT=3001; npm start
```

**Windows (CMD):**
```bash
set PORT=3001 && npm start
```

**Mac/Linux:**
```bash
PORT=3001 npm start
```

### TypeScript errors:

If you see TypeScript compilation errors:
1. Make sure all dependencies are installed: `npm install`
2. Check that `tsconfig.json` is present
3. Restart the development server

### Styles don't look right:

1. Verify Tailwind is configured:
   - Check `tailwind.config.js` exists
   - Check `postcss.config.js` exists
   - Check `src/index.css` has Tailwind directives

2. Rebuild Tailwind:
   ```bash
   npm install -D tailwindcss postcss autoprefixer
   ```

3. Clear cache and restart:
   ```bash
   npm start -- --reset-cache
   ```

### Build fails:

1. Clear node_modules and reinstall:
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   ```

2. Clear build cache:
   ```bash
   npm start -- --reset-cache
   ```

## 📊 How It Works

### Anti-Martingale Algorithm

1. **Starting Position**: Begin with base unit size
2. **After Win**: Multiply position by win multiplier (up to max multiplier)
3. **After Loss**: Reset position to base unit × loss reduction
4. **Consecutive Wins**: Apply bonus multiplier after 3+ wins
5. **Profit Lock**: Lock in percentage of profits (future feature)

### Optimization Process

The optimizer tests all combinations of:
- Win Multipliers: [1.3, 1.5, 1.7, 2.0, 2.5]
- Max Multipliers: [3, 5, 7, 10, 15]
- Loss Reductions: [0.5, 0.7, 1.0]
- Profit Locks: [0, 20, 40]
- Win Bonuses: [0, 10, 20]

For each combination, it:
1. Simulates all trades with those parameters
2. Calculates final capital and total profit
3. Ranks by total profit
4. Returns top 20 configurations

## 🚀 Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Import project in [Vercel](https://vercel.com)
3. Vercel will auto-detect React and deploy

### Deploy to Netlify

1. Build the project: `npm run build`
2. Drag and drop the `build` folder to [Netlify](https://netlify.com)

### Deploy to GitHub Pages

1. Install gh-pages: `npm install --save-dev gh-pages`
2. Add to `package.json`:
   ```json
   "homepage": "https://yourusername.github.io/anti-marginal",
   "scripts": {
     "predeploy": "npm run build",
     "deploy": "gh-pages -d build"
   }
   ```
3. Deploy: `npm run deploy`

## 📄 License

This project is open source and available for personal and commercial use.

## 🤝 Contributing

Contributions are welcome! Feel free to:
- Submit bug reports
- Suggest new features
- Open pull requests
- Improve documentation

## ⚠️ Disclaimer

This tool is for educational and analysis purposes only. Past performance does not guarantee future results. Always do your own research and consult with financial advisors before making trading decisions.

---

**Happy Trading! 📈**

Made with ❤️ using React, TypeScript, and Tailwind CSS
