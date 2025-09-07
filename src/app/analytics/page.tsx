"use client";
import { useMemo, useState } from 'react';
import Link from "next/link";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";

export default function Page() {
  // Dummy data
  const summary = {
    totalTx: 42,
    totalGasUsed: 1234567,
    totalGasCost: "0.045 ETH",
    firstTx: "2024-08-01",
    lastTx: "2024-09-01",
  };

  const daily = [
    { date: "28", count: 3, gas: 25000 },
    { date: "29", count: 7, gas: 56000 },
    { date: "30", count: 2, gas: 14000 },
    { date: "31", count: 5, gas: 47000 },
    { date: "01", count: 6, gas: 62000 },
  ];

  const [txs, setTxs] = useState(Array.from({ length: 10 }, (_, i) => ({
    hash: `0x123abc${i}`,
    method: i % 2 === 0 ? "mint" : "upgradeTokenTo",
    date: "2024-09-01",
    gas: (20000 + i * 1000).toLocaleString(),
  })));

  const [range, setRange] = useState({ from: "2024-08-28", to: "2024-09-01" });

  // Table setup
  const columnHelper = createColumnHelper<typeof txs[0]>();
  const columns = useMemo(() => ([
    columnHelper.accessor("hash", {
      header: "Tx Hash",
      cell: (info) => (
        <a
          href={`https://taikoscan.io/tx/${info.getValue()}`}
          target="_blank"
          rel="noopener noreferrer"
          className="link link-primary"
        >
          {info.getValue().slice(0, 10)}...
        </a>
      ),
    }),
    columnHelper.accessor("method", {
      header: "Method",
      cell: (info) => info.getValue(),
    }),
    columnHelper.accessor("date", {
      header: "Date",
      cell: (info) => info.getValue(),
    }),
    columnHelper.accessor("gas", {
      header: "Gas Used",
      cell: (info) => info.getValue(),
    }),
  ]), []);
  const table = useReactTable({
    data: txs,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <div className="text-sm p-2">
      <header className="flex flex-row justify-between items-center h-16">
        <div className="flex-1">
          <Link href="/" className="btn btn-ghost text-lg">
            ← Back
          </Link>
        </div>
        <h1 className="flex-1 text-center font-bold hidden sm:inline-block">
          Analytics
        </h1>
        <div className="flex-1"></div>
      </header>

      {/* KPI cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6 lg:gap-8 mt-4">
        <div className="card bg-base-100 shadow-sm">
          <div className="card-body p-4">
            <h2 className="text-xs text-gray-500">Total Transactions</h2>
            <p className="text-xl font-bold">{summary.totalTx}</p>
          </div>
        </div>
        <div className="card bg-base-100 shadow-sm">
          <div className="card-body p-4">
            <h2 className="text-xs text-gray-500">Total Gas Used</h2>
            <p className="text-xl font-bold">{summary.totalGasUsed}</p>
          </div>
        </div>
        <div className="card bg-base-100 shadow-sm">
          <div className="card-body p-4">
            <h2 className="text-xs text-gray-500">Total Gas Cost</h2>
            <p className="text-xl font-bold">{summary.totalGasCost}</p>
          </div>
        </div>
      </div>

      {/* Date Range Filter */}
      <div className="sm:flex mt-6">
        <div className=" flex gap-2 items-center flex-1">
          <input
            type="date"
            className="input input-bordered input-sm sm:input-md flex-1"
            value={range.from}
            onChange={(e) => setRange({ ...range, from: e.target.value })}
          />
          <span className="text-xs sm:text-base">to</span>
          <input
            type="date"
            className="input input-bordered input-sm sm:input-md flex-1"
            value={range.to}
            onChange={(e) => setRange({ ...range, to: e.target.value })}
          />
        </div>
        <button className="btn btn-sm btn-primary rounded-sm block mt-2 sm:mt-0 sm:ms-2 mx-auto flex-none">
          Apply
        </button>
      </div>

      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={daily}>
          <XAxis dataKey="date" stroke="#8884d8" />
          <YAxis width={20} />
          <Tooltip />
          <Bar dataKey="count" fill="#8884d8" />
        </BarChart>
      </ResponsiveContainer>

      {/* Transactions table */}
      <div className="overflow-x-auto mt-6">
        <table className="table table-zebra w-full">
          <thead>
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <th key={header.id}>
                  {header.isPlaceholder
                    ? null
                    : flexRender(
                      header.column.columnDef.header,
                      header.getContext()
                    )}
                </th>
              ))}
            </tr>
          ))}
          </thead>
          <tbody>
          {table.getRowModel().rows.map((row) => (
            <tr key={row.id}>
              {row.getVisibleCells().map((cell) => (
                <td key={cell.id}>
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </td>
              ))}
            </tr>
          ))}
          </tbody>
        </table>
      </div>

      <footer className="mt-6 text-center text-xs text-gray-500">
        Powered by Intraverse ✨
      </footer>
    </div>
  );
}
