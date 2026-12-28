# MeteoPredict: Next-Day Weather Estimate

A web app that estimates tomorrow's weather from the last 2 or 3 days, and tests its own accuracy against past weather for any city.

**Live demo:** https://papaya-hamster-776b18.netlify.app

![MeteoPredict screenshot](screenshot.png)

## Features

- Next-day temperature, rain probability, humidity, wind speed and pressure trend
- 2-day and 3-day analysis modes
- Loads recent weather for a city from the [Open-Meteo](https://open-meteo.com/) API (no API key needed)
- Accuracy test on past days, compared with a simple "same as the day before" baseline
- Temperature trend chart
- Sample data presets, dark mode and copy forecast

## How it works

1. **Weighted average:** newer days count more (20%, 30%, 50% in 3-day mode; 35%, 65% in 2-day mode).
2. **Trend:** part of the recent day-to-day change is added to the average.
3. **Rain probability:** a score based on sky condition, humidity and pressure change.

This is a rule-based estimate, not a trained machine learning model. For official warnings, check your national weather service.

## How to run

Download or clone this repository and open `index.html` in your browser. Loading city data needs an internet connection.

## Project structure

| File | Purpose |
|---|---|
| `index.html` | Page layout |
| `app.js` | Prediction, accuracy test, chart and API calls |
| `styles.css` | Compiled Tailwind CSS |

## Author

**Huzaifa Ghouri**, Computer Science, UET Taxila
