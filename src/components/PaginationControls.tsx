import React from 'react';

interface PaginationControlsProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  hasNext: boolean;
  hasPrev: boolean;
}

const PaginationControls: React.FC<PaginationControlsProps> = ({ 
  currentPage, 
  totalPages, 
  onPageChange, 
  hasNext, 
  hasPrev 
}) => {
  const getPageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 5;
    
    if (totalPages <= maxVisiblePages) {
      // If total pages is less than or equal to max visible, show all
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Calculate the range of pages to show
      const startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
      const endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
      
      // Adjust start page if needed to show maxVisiblePages
      const adjustedStart = Math.max(1, endPage - maxVisiblePages + 1);
      
      // Add first page if not included
      if (adjustedStart > 1) {
        pages.push(1);
        if (adjustedStart > 2) pages.push(-1); // -1 represents ellipsis
      }
      
      // Add the visible pages
      for (let i = adjustedStart; i <= endPage; i++) {
        pages.push(i);
      }
      
      // Add last page if not included
      if (endPage < totalPages) {
        if (endPage < totalPages - 1) pages.push(-1); // -1 represents ellipsis
        pages.push(totalPages);
      }
    }
    
    return pages;
  };

  const handlePageClick = (page: number) => {
    if (page !== -1 && page !== currentPage) {
      onPageChange(page);
    }
  };

  const pageNumbers = getPageNumbers();

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      padding: '20px',
      gap: '8px'
    }}>
      <button
        onClick={() => hasPrev && onPageChange(currentPage - 1)}
        disabled={!hasPrev}
        style={{
          padding: '8px 12px',
          border: '1px solid #ced4da',
          backgroundColor: hasPrev ? '#fff' : '#f8f9fa',
          color: hasPrev ? '#007bff' : '#6c757d',
          borderRadius: '4px',
          cursor: hasPrev ? 'pointer' : 'not-allowed',
          fontSize: '0.9rem'
        }}
      >
        Previous
      </button>
      
      {pageNumbers.map((page, index) => (
        <React.Fragment key={index}>
          {page === -1 ? (
            <span style={{ padding: '8px' }}>...</span>
          ) : (
            <button
              onClick={() => handlePageClick(page)}
              style={{
                padding: '8px 12px',
                border: currentPage === page ? '1px solid #007bff' : '1px solid #ced4da',
                backgroundColor: currentPage === page ? '#007bff' : '#fff',
                color: currentPage === page ? '#fff' : '#007bff',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '0.9rem',
                minWidth: '36px'
              }}
              className={currentPage === page ? 'active' : ''}
            >
              {page}
            </button>
          )}
        </React.Fragment>
      ))}
      
      <button
        onClick={() => hasNext && onPageChange(currentPage + 1)}
        disabled={!hasNext}
        style={{
          padding: '8px 12px',
          border: '1px solid #ced4da',
          backgroundColor: hasNext ? '#fff' : '#f8f9fa',
          color: hasNext ? '#007bff' : '#6c757d',
          borderRadius: '4px',
          cursor: hasNext ? 'pointer' : 'not-allowed',
          fontSize: '0.9rem'
        }}
      >
        Next
      </button>
    </div>
  );
};

export default PaginationControls;