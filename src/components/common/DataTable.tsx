import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Search,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  Download,
  Filter,
  SlidersHorizontal,
  CheckSquare,
  Square,
  FileSpreadsheet
} from 'lucide-react';
import { toast } from 'sonner';

export interface Column<T> {
  key: string;
  header: string;
  accessor: (item: T) => React.ReactNode;
  sortable?: boolean;
  sortValue?: (item: T) => string | number;
  filterValues?: string[];
  filterFn?: (item: T, filterValue: string) => boolean;
}

interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  searchPlaceholder?: string;
  searchField?: (item: T) => string;
  title?: string;
  description?: string;
  pageSize?: number;
  onRowClick?: (item: T) => void;
  actions?: (item: T) => React.ReactNode;
  bulkActions?: (selectedItems: T[]) => React.ReactNode;
  emptyState?: React.ReactNode;
  serverSide?: boolean;
  totalCount?: number;
  onSearchChange?: (term: string) => void;
  /** Starting search text and page, e.g. from the URL. */
  initialSearch?: string;
  initialPage?: number;
  onFilterChange?: (filters: Record<string, string>) => void;
  onPageChange?: (page: number) => void;
  onExport?: () => void;
  isLoading?: boolean;
}

export function DataTable<T extends { id: string }>({
  data,
  columns,
  searchPlaceholder = 'Search records...',
  searchField,
  title,
  description,
  pageSize = 10,
  onRowClick,
  actions,
  bulkActions,
  emptyState,
  serverSide = false,
  totalCount = 0,
  onSearchChange,
  initialSearch = '',
  initialPage = 1,
  onFilterChange,
  onPageChange,
  onExport,
  isLoading = false
}: DataTableProps<T>) {
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [activeFilters, setActiveFilters] = useState<Record<string, string>>({});
  const searchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Clear timeout on unmount
  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    };
  }, []);

  // Search & Filtered Data
  const filteredData = useMemo(() => {
    return data.filter((item) => {
      // Free text search
      if (searchTerm) {
        const text = searchField ? searchField(item) : JSON.stringify(item).toLowerCase();
        if (!text.toLowerCase().includes(searchTerm.toLowerCase())) {
          return false;
        }
      }

      // Column filters
      for (const [colKey, filterVal] of Object.entries(activeFilters)) {
        if (!filterVal || filterVal === 'ALL') continue;
        const col = columns.find(c => c.key === colKey);
        if (col && col.filterFn) {
          if (!col.filterFn(item, filterVal)) return false;
        }
      }

      return true;
    });
  }, [data, searchTerm, activeFilters, columns, searchField]);

  // Sorted Data
  const sortedData = useMemo(() => {
    if (!sortKey) return filteredData;
    const col = columns.find(c => c.key === sortKey);
    if (!col || !col.sortValue) return filteredData;

    return [...filteredData].sort((a, b) => {
      const valA = col.sortValue!(a);
      const valB = col.sortValue!(b);

      if (typeof valA === 'number' && typeof valB === 'number') {
        return sortOrder === 'asc' ? valA - valB : valB - valA;
      }
      return sortOrder === 'asc'
        ? String(valA).localeCompare(String(valB))
        : String(valB).localeCompare(String(valA));
    });
  }, [filteredData, sortKey, sortOrder, columns]);

  // Paginated Data
  const totalPages = serverSide ? Math.ceil(totalCount / pageSize) || 1 : Math.ceil(sortedData.length / pageSize) || 1;
  const paginatedData = useMemo(() => {
    if (serverSide) return data;
    const start = (currentPage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, currentPage, pageSize, serverSide, data]);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchTerm(val);

    if (serverSide && onSearchChange) {
      if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
      searchTimeoutRef.current = setTimeout(() => {
        setCurrentPage(1);
        onSearchChange(val);
        if (onPageChange) onPageChange(1);
      }, 500); // 500ms debounce
    } else if (!serverSide) {
      setCurrentPage(1);
    }
  };

  const handleFilter = (colKey: string, val: string) => {
    const newFilters = { ...activeFilters, [colKey]: val };
    setActiveFilters(newFilters);
    setCurrentPage(1);
    if (serverSide && onFilterChange) {
      onFilterChange(newFilters);
      if (onPageChange) onPageChange(1);
    }
  };

  const handlePageClick = (page: number) => {
    setCurrentPage(page);
    if (serverSide && onPageChange) onPageChange(page);
  };

  // Row selection handlers
  const toggleSelectAll = () => {
    if (selectedIds.size === paginatedData.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(paginatedData.map(i => i.id)));
    }
  };

  const toggleSelectRow = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const newSet = new Set(selectedIds);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setSelectedIds(newSet);
  };

  // Export CSV
  const handleExportCSV = () => {
    if (serverSide && onExport) {
      onExport();
      return;
    }
    const csvRows = [];
    const headers = columns.map(c => c.header).join(',');
    csvRows.push(headers);

    sortedData.forEach(item => {
      const row = columns.map(c => {
        if (c.sortValue) {
          return `"${String(c.sortValue(item)).replace(/"/g, '""')}"`;
        }
        return `"${item.id}"`;
      });
      csvRows.push(row.join(','));
    });

    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SELL_Export_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    toast.success(`Exported ${sortedData.length} records to CSV!`);
  };

  const handleSort = (key: string) => {
    if (sortKey === key) {
      if (sortOrder === 'asc') setSortOrder('desc');
      else {
        setSortKey(null);
        setSortOrder('asc');
      }
    } else {
      setSortKey(key);
      setSortOrder('asc');
    }
  };

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-neutral-200 dark:border-zinc-800 shadow-card-soft overflow-hidden">
      {/* Header Bar */}
      {(title || description) && (
        <div className="px-6 py-5 border-b border-neutral-200 dark:border-zinc-800 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            {title && <h3 className="text-base font-bold text-neutral-900 dark:text-white">{title}</h3>}
            {description && <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">{description}</p>}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleExportCSV}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-neutral-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-neutral-700 dark:text-neutral-200 text-xs font-semibold hover:border-gold-500 transition-colors shadow-sm"
            >
              <Download size={14} className="text-gold-500" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>
      )}

      {/* Control Bar: Search & Column Filters */}
      <div className="p-4 border-b border-neutral-200 dark:border-zinc-800 flex flex-col md:flex-row md:items-center justify-between gap-3 bg-neutral-50/50 dark:bg-zinc-950/40">
        <div className="flex-1 max-w-md relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            placeholder={searchPlaceholder}
            value={searchTerm}
            onChange={handleSearch}
            className="w-full pl-10 pr-4 py-2 bg-white/50 dark:bg-neutral-800/50 border border-neutral-200 dark:border-neutral-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-gold-500/50 transition-all text-sm"
          />
        </div>

        {/* Filters dropdown list */}
        <div className="flex items-center gap-2 flex-wrap">
          {columns.filter(c => c.filterValues).map(col => (
            <div key={col.key} className="flex items-center gap-1.5 bg-white dark:bg-zinc-900 px-3 py-1.5 rounded-xl border border-neutral-200 dark:border-zinc-800 text-xs shadow-sm">
              <Filter size={12} className="text-gold-500" />
              <span className="text-neutral-500 dark:text-neutral-400 font-medium">{col.header}:</span>
              <select
                className="appearance-none bg-white/50 dark:bg-neutral-800/50 border border-neutral-200 dark:border-neutral-700 rounded-lg pl-3 pr-8 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-gold-500"
                value={activeFilters[col.key] || 'ALL'}
                onChange={(e) => handleFilter(col.key, e.target.value)}
              >
                <option value="ALL">All</option>
                {col.filterValues!.map(v => (
                  <option key={v} value={v}>{v}</option>
                ))}
              </select>
            </div>
          ))}

          {selectedIds.size > 0 && bulkActions && (
            <div className="flex items-center gap-2 pl-2 border-l border-neutral-300 dark:border-zinc-700">
              <span className="text-xs font-bold text-gold-600 dark:text-gold-400">{selectedIds.size} Selected</span>
              {bulkActions(data.filter(i => selectedIds.has(i.id)))}
            </div>
          )}
        </div>
      </div>

      {/* Table Container */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-neutral-100/70 dark:bg-zinc-950/70 border-b border-neutral-200 dark:border-zinc-800 text-[11px] font-bold text-neutral-500 dark:text-zinc-400 uppercase tracking-wider select-none">
              <th className="p-4 w-10 text-center">
                <button onClick={toggleSelectAll} className="text-neutral-400 hover:text-gold-500 transition-colors">
                  {selectedIds.size === paginatedData.length && paginatedData.length > 0 ? (
                    <CheckSquare size={16} className="text-gold-500" />
                  ) : (
                    <Square size={16} />
                  )}
                </button>
              </th>
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`p-4 ${col.sortable ? 'cursor-pointer hover:text-neutral-900 dark:hover:text-white transition-colors' : ''}`}
                  onClick={() => col.sortable && handleSort(col.key)}
                >
                  <div className="flex items-center gap-1.5">
                    <span>{col.header}</span>
                    {col.sortable && (
                      <span className="text-neutral-400">
                        {sortKey === col.key ? (
                          sortOrder === 'asc' ? <ChevronUp size={14} className="text-gold-500" /> : <ChevronDown size={14} className="text-gold-500" />
                        ) : (
                          <SlidersHorizontal size={12} className="opacity-40" />
                        )}
                      </span>
                    )}
                  </div>
                </th>
              ))}
              {actions && <th className="p-4 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200/60 dark:divide-zinc-800/60 text-xs">
            {isLoading ? (
              Array.from({ length: pageSize }).map((_, rowIndex) => (
                <tr key={`skeleton-${rowIndex}`}>
                  <td className="p-4" />
                  {columns.map((col) => (
                    <td key={col.key} className="p-4">
                      <div className="h-3 w-full max-w-[10rem] rounded bg-neutral-100 dark:bg-zinc-800 animate-pulse" />
                    </td>
                  ))}
                  {actions && <td className="p-4" />}
                </tr>
              ))
            ) : data.length === 0 && emptyState ? (
              <tr>
                <td colSpan={columns.length + (actions ? 2 : 1)} className="p-0 border-none">
                  {emptyState}
                </td>
              </tr>
            ) : paginatedData.length === 0 ? (
              <tr>
                <td colSpan={columns.length + (actions ? 2 : 1)} className="py-12 text-center text-neutral-500 dark:text-neutral-400">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <FileSpreadsheet size={32} className="text-neutral-300 dark:text-zinc-700" />
                    <p className="font-semibold text-sm">No matching records found</p>
                    <p className="text-xs text-neutral-400">Try adjusting search query or filters</p>
                  </div>
                </td>
              </tr>
            ) : (
              paginatedData.map((item) => {
                const isSelected = selectedIds.has(item.id);

                return (
                  <tr
                    key={item.id}
                    onClick={() => onRowClick && onRowClick(item)}
                    className={`transition-colors ${isSelected
                      ? 'bg-gold-500/10 dark:bg-gold-500/10'
                      : 'hover:bg-neutral-50 dark:hover:bg-zinc-800/50'
                      } ${onRowClick ? 'cursor-pointer' : ''}`}
                  >
                    <td className="p-4 text-center" onClick={(e) => toggleSelectRow(item.id, e)}>
                      <button className="text-neutral-400 hover:text-gold-500 transition-colors">
                        {isSelected ? <CheckSquare size={16} className="text-gold-500" /> : <Square size={16} />}
                      </button>
                    </td>
                    {columns.map((col) => (
                      <td key={col.key} className="p-4 text-neutral-800 dark:text-neutral-200">
                        {col.accessor(item)}
                      </td>
                    ))}
                    {actions && (
                      <td className="p-4 text-right" onClick={(e) => e.stopPropagation()}>
                        {actions(item)}
                      </td>
                    )}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="p-4 border-t border-neutral-200 dark:border-zinc-800 flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-neutral-500 dark:text-neutral-400 bg-neutral-50/50 dark:bg-zinc-950/40">
        <span className="text-sm text-neutral-500">
          Showing {paginatedData.length > 0 ? (currentPage - 1) * pageSize + 1 : 0} to{' '}
          {serverSide ? Math.min(currentPage * pageSize, totalCount) : Math.min(currentPage * pageSize, sortedData.length)} of {serverSide ? totalCount : sortedData.length} entries
        </span>

        <div className="flex items-center gap-2">
          <button
            onClick={() => handlePageClick(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
            className="p-2 rounded-lg border border-neutral-200 dark:border-neutral-700 disabled:opacity-50 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors"
          >
            <ChevronLeft size={16} />
          </button>
          <span className="text-sm font-medium px-4 py-1.5 bg-neutral-100 dark:bg-neutral-800 rounded-lg">
            Page {currentPage} of {totalPages}
          </span>
          <button
            onClick={() => handlePageClick(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage === totalPages}
            className="p-2 rounded-lg border border-neutral-200 dark:border-neutral-700 disabled:opacity-50 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
