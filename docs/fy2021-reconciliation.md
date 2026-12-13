# FY2021 net sales reconciliation — open audit

## Verified source differences

- Excel annual P&L workbook (Power Query embedded DataMashup, Formulas/Section1.m): imports a precomputed `net_sales_amount` from `fact_sales_monthly_with_cost.csv`. The query does not calculate invoice deductions; the upstream definition of the supplied field is unavailable. Its date table uses `Date.Year(Date.AddMonths([month],4))`: FY2021 is September 2020–August 2021. The date dimension ends August 1, 2021, consistent with monthly-grain facts. The saved P&L screenshot shows all region, market, customer and division filters set to All.
- SQL: [original views](https://github.com/arpan-data/atliq-hardware-sql-business-analysis/blob/main/02_SQL_Features/SQL_Feature_02_Views.sql) compute gross sales as rounded quantity × gross price, then subtract pre-invoice discount and post-invoice discounts plus other deductions. The report filters stored `fiscal_year = 2021`; saved monthly results show all twelve month names but do not include calendar years. The exact date range and source join coverage still require a database check.
- Power BI: saved FY2021 dashboard reports $823.85M. The original PBIX contains a compressed semantic model; its DAX and source rows have not been independently extracted here. Agreement with SQL to rounding is not proof of identical logic.

## Quantified gap

| Item | USD million |
| --- | ---: |
| SQL market total (rounded rows) | 823.84 |
| Excel annual P&L | 598.90 |
| Difference | 224.94 |
| Four additional SQL markets | 3.17 |
| Remaining unexplained | 221.77 |

The source/metric differences above are verified, but their contribution to the residual is not. Do not claim that market scope or discounts alone explain the gap.

## Required checks before calling this reconciled

1. Export the Excel Net Sales DAX measure and source totals by month, market and customer, including the source net_sales_amount definition if available.
2. Export Power BI Net Sales measure, fiscal year calculation, and FY2021 actual-only totals at the same grain.
3. In MySQL run the following against the original database:

```sql
SELECT MIN(date), MAX(date), COUNT(*) AS rows_count,
       SUM(gross_price_total) AS gross_sales,
       SUM(net_invoice_sales) AS after_pre_invoice,
       SUM(net_sales) AS after_post_invoice
FROM net_sales WHERE fiscal_year = 2021;

SELECT DATE_FORMAT(date, '%Y-%m') AS calendar_month,
       market, SUM(net_sales) AS net_sales
FROM net_sales
WHERE fiscal_year = 2021
GROUP BY calendar_month, market
ORDER BY calendar_month, market;
```

4. Compare the same calendar months and common markets, then isolate row coverage, source version and discount differences. Check uniqueness and unmatched keys for the SQL inner joins. Retain a bridge that sums to the full gap.

Until these checks are complete, treat the Excel and SQL/Power BI figures as separate training-model results.
