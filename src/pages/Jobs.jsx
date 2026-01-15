import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useJobsStore } from '../store/useJobsStore';
import { useToastStore } from '../store/useToastStore';
import { useApp } from '../context/AppContext';
import { JobStage } from '../types/index';

function Jobs() {
  const navigate = useNavigate();
  const { showNotification } = useApp();
  const { showToast } = useToastStore();

  const {
    jobs,
    selectedJobs,
    loading,
    fetchJobs,
    toggleJobSelection,
    deselectAll,
    updateJob,
    deleteJob,
    bulkUpdateStage,
    bulkDelete,
  } = useJobsStore();

  // Default to table view, persist preference in localStorage
  const [viewMode, setViewMode] = useState(() => {
    const saved = localStorage.getItem('jobs-view-mode');
    return saved || 'list'; // Default to table/list view
  });

  // Persist view mode preference
  const handleViewModeChange = (mode) => {
    setViewMode(mode);
    localStorage.setItem('jobs-view-mode', mode);
  };

  // Filter state with checkbox support
  const [stageFilters, setStageFilters] = useState({
    ACTIVE: true,
    DRAFT: true,
    PAUSED: true,
    CLOSED: true
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [showStageMenu, setShowStageMenu] = useState(false);
  const [activeFilterDropdown, setActiveFilterDropdown] = useState(null);

  // Grouping state (up to 2 levels)
  const [activeGroupings, setActiveGroupings] = useState([]);
  const [collapsedGroups, setCollapsedGroups] = useState(new Set());
  const [activeColumnMenu, setActiveColumnMenu] = useState(null);
  const [sortState, setSortState] = useState({ column: null, direction: 'asc' });

  // Refs
  const filterDropdownRef = useRef(null);
  const headerCheckboxRef = useRef(null);
  const columnsRef = useRef(null);

  // Column visibility state
  const [visibleColumns, setVisibleColumns] = useState({
    title: true, stage: true, mode: true, interviews: true, completed: true, created: true
  });
  const [columnsDropdownOpen, setColumnsDropdownOpen] = useState(false);

  // Row action menu state
  const [activeRowMenu, setActiveRowMenu] = useState(null);
  const [rowMenuPosition, setRowMenuPosition] = useState({ top: 0, right: 0 });
  const [rowMenuFlipUp, setRowMenuFlipUp] = useState(false);

  // Column menu position
  const [colMenuPosition, setColMenuPosition] = useState({ top: 0, left: 0 });

  // Bulk actions more menu
  const [bulkMoreMenuOpen, setBulkMoreMenuOpen] = useState(false);

  // Groupable columns for jobs
  const groupableColumns = ['stage', 'interviewMode'];

  // Toggle column visibility
  const toggleColumnVisibility = (column) => {
    setVisibleColumns(prev => ({ ...prev, [column]: !prev[column] }));
  };

  // Show all columns
  const showAllColumns = () => {
    setVisibleColumns({
      title: true, stage: true, mode: true, interviews: true, completed: true, created: true
    });
  };

  // Handle column menu open with position calculation
  const handleColumnMenuOpen = (columnName, e) => {
    e.stopPropagation();
    const isOpening = activeColumnMenu !== columnName;
    if (isOpening) {
      const headerCell = e.currentTarget.closest('th');
      const cellRect = headerCell.getBoundingClientRect();
      setColMenuPosition({
        top: cellRect.bottom + 4,
        left: cellRect.left
      });
    }
    setActiveColumnMenu(isOpening ? columnName : null);
  };

  // Handle header click for sorting
  const handleHeaderSort = (column, e) => {
    if (e.target.closest('.col-menu-trigger') || e.target.closest('.col-dropdown')) {
      return;
    }
    const newDirection = sortState.column === column && sortState.direction === 'asc' ? 'desc' : 'asc';
    setSortState({ column, direction: newDirection });
  };

  // Handle row menu toggle with position calculation
  const handleRowMenuToggle = (jobId, e) => {
    e.stopPropagation();
    const isOpening = activeRowMenu !== jobId;
    if (isOpening) {
      const button = e.currentTarget;
      const rect = button.getBoundingClientRect();
      const menuHeight = 160; // Approximate menu height
      const spaceBelow = window.innerHeight - rect.bottom;
      const shouldFlipUp = spaceBelow < menuHeight + 20;

      setRowMenuPosition({
        top: rect.bottom + 4,
        right: window.innerWidth - rect.right
      });
      setRowMenuFlipUp(shouldFlipUp);
    }
    setActiveRowMenu(isOpening ? jobId : null);
  };

  // Add a grouping level (max 2)
  const addGrouping = (columnName) => {
    if (!groupableColumns.includes(columnName)) return;
    if (activeGroupings.includes(columnName)) return;
    if (activeGroupings.length >= 2) return;
    setActiveGroupings([...activeGroupings, columnName]);
    setActiveColumnMenu(null);
  };

  // Remove a grouping level
  const removeGrouping = (columnName) => {
    setActiveGroupings(activeGroupings.filter(g => g !== columnName));
  };

  // Clear all groupings
  const clearAllGroupings = () => {
    setActiveGroupings([]);
    setCollapsedGroups(new Set());
  };

  // Toggle group collapse
  const toggleGroupCollapse = (groupId) => {
    setCollapsedGroups(prev => {
      const newSet = new Set(prev);
      if (newSet.has(groupId)) {
        newSet.delete(groupId);
      } else {
        newSet.add(groupId);
      }
      return newSet;
    });
  };

  // Group data hierarchically for 2-level grouping
  const groupDataHierarchically = (data, groupings, level = 0) => {
    if (level >= groupings.length) {
      return data;
    }

    const groupField = groupings[level];
    const groups = {};

    data.forEach(item => {
      const groupValue = item[groupField] || 'Uncategorized';
      if (!groups[groupValue]) {
        groups[groupValue] = [];
      }
      groups[groupValue].push(item);
    });

    const result = {};
    // Sort by stage order
    const stageOrder = ['ACTIVE', 'DRAFT', 'PAUSED', 'CLOSED'];
    const sortedKeys = Object.keys(groups).sort((a, b) => {
      const aIndex = stageOrder.indexOf(a);
      const bIndex = stageOrder.indexOf(b);
      if (aIndex === -1 && bIndex === -1) return a.localeCompare(b);
      if (aIndex === -1) return 1;
      if (bIndex === -1) return -1;
      return aIndex - bIndex;
    });

    sortedKeys.forEach(key => {
      result[key] = {
        items: groups[key],
        children: groupDataHierarchically(groups[key], groupings, level + 1)
      };
    });

    return result;
  };

  // Get selection state for a group of items
  const getGroupSelectionState = (items) => {
    const itemIds = items.map(item => item.jobId);
    const selectedCount = itemIds.filter(id => selectedJobs.has(id)).length;
    return {
      allSelected: selectedCount === itemIds.length && itemIds.length > 0,
      someSelected: selectedCount > 0 && selectedCount < itemIds.length,
      noneSelected: selectedCount === 0
    };
  };

  // Toggle selection for all items in a group
  const toggleGroupSelection = (items, e) => {
    e.stopPropagation();
    const { allSelected } = getGroupSelectionState(items);

    items.forEach(item => {
      if (allSelected) {
        if (selectedJobs.has(item.jobId)) toggleJobSelection(item.jobId);
      } else {
        if (!selectedJobs.has(item.jobId)) toggleJobSelection(item.jobId);
      }
    });
  };

  // Toggle stage filter option
  const toggleStageFilterOption = (stage) => {
    setStageFilters(prev => ({
      ...prev,
      [stage]: !prev[stage]
    }));
  };

  // Select all stages
  const selectAllStages = () => {
    setStageFilters({
      ACTIVE: true,
      DRAFT: true,
      PAUSED: true,
      CLOSED: true
    });
  };

  // Clear all stages
  const clearAllStages = () => {
    setStageFilters({
      ACTIVE: false,
      DRAFT: false,
      PAUSED: false,
      CLOSED: false
    });
  };

  // Get stage filter count text
  const getStageFilterCountText = () => {
    const values = Object.values(stageFilters);
    const checkedCount = values.filter(v => v).length;
    if (checkedCount === 0) return 'None';
    if (checkedCount === values.length) return 'All';
    return checkedCount.toString();
  };

  // Sort data
  const sortData = (data) => {
    if (!sortState.column) return data;

    return [...data].sort((a, b) => {
      let aVal, bVal;

      // Map column names to data fields
      if (sortState.column === 'title') {
        aVal = a.jobTitle;
        bVal = b.jobTitle;
      } else if (sortState.column === 'interviews') {
        aVal = (a.completedInterviews || 0) + (a.pendingInterviews || 0);
        bVal = (b.completedInterviews || 0) + (b.pendingInterviews || 0);
      } else if (sortState.column === 'completed') {
        aVal = a.completedInterviews || 0;
        bVal = b.completedInterviews || 0;
      } else if (sortState.column === 'mode') {
        aVal = a.interviewMode || 'BOTH';
        bVal = b.interviewMode || 'BOTH';
      } else if (sortState.column === 'created') {
        aVal = new Date(a.createdAt || 0).getTime();
        bVal = new Date(b.createdAt || 0).getTime();
      } else {
        aVal = a[sortState.column];
        bVal = b[sortState.column];
      }

      if (sortState.column === 'stage') {
        const stageOrder = { 'ACTIVE': 3, 'DRAFT': 2, 'PAUSED': 1, 'CLOSED': 0 };
        aVal = stageOrder[aVal] || 0;
        bVal = stageOrder[bVal] || 0;
      } else if (typeof aVal === 'string') {
        aVal = (aVal || '').toLowerCase();
        bVal = (bVal || '').toLowerCase();
      }

      if (aVal < bVal) return sortState.direction === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortState.direction === 'asc' ? 1 : -1;
      return 0;
    });
  };

  // Handle sort
  const handleSort = (column, direction) => {
    setSortState({ column, direction });
    setActiveColumnMenu(null);
  };

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest('.filter-dropdown')) {
        setActiveFilterDropdown(null);
      }
      if (!event.target.closest('.col-menu-trigger') && !event.target.closest('.col-dropdown')) {
        setActiveColumnMenu(null);
      }
      if (!event.target.closest('.columns-toggle')) {
        setColumnsDropdownOpen(false);
      }
      if (!event.target.closest('.row-action-menu')) {
        setActiveRowMenu(null);
      }
      if (!event.target.closest('.bulk-action-menu')) {
        setBulkMoreMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch jobs on mount
  useEffect(() => {
    fetchJobs().catch(() => {
      showNotification('Failed to load jobs', 'error');
    });
  }, [fetchJobs, showNotification]);

  // Filter jobs using checkbox filters
  const filteredJobs = jobs
    .filter((job) => stageFilters[job.stage || 'ACTIVE'])
    .filter((job) =>
      searchQuery
        ? job.jobTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
          job.jobId.toLowerCase().includes(searchQuery.toLowerCase())
        : true
    );

  // Apply sorting
  const sortedJobs = sortData(filteredJobs);

  const handleStageChange = async (jobId, stage) => {
    const stageLabels = {
      'DRAFT': 'Draft',
      'ACTIVE': 'Active',
      'PAUSED': 'Paused',
      'CLOSED': 'Closed'
    };

    updateJob(jobId, { stage });
    showNotification(`Role moved to ${stageLabels[stage]}`, 'success');
  };

  const handleCopyLink = (link) => {
    navigator.clipboard.writeText(link);
    showNotification('Link copied to clipboard!', 'success');
  };

  const handleEdit = (jobId) => {
    navigate(`/jobs/${jobId}`);
  };

  const handleDelete = async (jobId) => {
    if (confirm('Are you sure you want to delete this role?')) {
      try {
        await deleteJob(jobId);
        showNotification('Role deleted successfully', 'success');
      } catch (error) {
        showNotification('Failed to delete role', 'error');
      }
    }
  };

  const handleBulkChangeStage = async (stage) => {
    const jobIds = Array.from(selectedJobs);
    try {
      await bulkUpdateStage(jobIds, stage);
      showNotification(`${selectedJobs.size} role(s) moved to ${stage}`, 'success');
      deselectAll();
    } catch (error) {
      showNotification('Failed to update stages', 'error');
    }
  };

  const handleBulkDelete = async () => {
    if (!confirm(`Are you sure you want to delete ${selectedJobs.size} role(s)?`)) {
      return;
    }

    const jobIds = Array.from(selectedJobs);
    try {
      await bulkDelete(jobIds);
      showNotification(`${selectedJobs.size} role(s) deleted`, 'success');
      deselectAll();
    } catch (error) {
      showNotification('Failed to delete roles', 'error');
    }
  };

  const handleSelectAll = (checked) => {
    if (checked) {
      sortedJobs.forEach((job) => {
        if (!selectedJobs.has(job.jobId)) {
          toggleJobSelection(job.jobId);
        }
      });
    } else {
      deselectAll();
    }
  };

  const generatePublicLink = (job) => {
    const slug = job.publicVacancyLink || job.jobTitle.toLowerCase().replace(/\s+/g, '-');
    return `https://app.recruiterai.com/apply?slug=${slug}`;
  };

  return (
    <>
      <div className="page-header">
        <div className="page-header-content">
          <h1 className="page-title">Open Roles</h1>
          <p className="page-subtitle">Manage job postings and AI-powered interviews</p>
        </div>
        <div className="page-actions">
          <button className="btn btn-primary" onClick={() => navigate('/jobs/new')}>
            <span className="material-symbols-sharp">add</span>
            Create Role
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="filter-bar dashboard-card" style={{ marginBottom: '1.5rem', padding: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div className="filter-bar-left" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flex: 1, flexWrap: 'wrap' }}>
          {/* Search */}
          <div className="search-input-wrapper" style={{ display: 'flex', alignItems: 'center', background: 'var(--bg-secondary)', borderRadius: '6px', padding: '0.5rem 0.75rem', minWidth: '200px', flex: 1, maxWidth: '300px' }}>
            <span className="material-symbols-sharp" style={{ color: 'var(--text-tertiary)', fontSize: '1.25rem', marginRight: '0.5rem' }}>search</span>
            <input
              type="text"
              placeholder="Search roles..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ border: 'none', background: 'transparent', outline: 'none', width: '100%', color: 'var(--text-primary)', fontSize: '0.875rem' }}
            />
          </div>

          {/* Stage Filter Dropdown */}
          <div className={`filter-dropdown ${activeFilterDropdown === 'stage' ? 'open' : ''}`} ref={filterDropdownRef} style={{ position: 'relative' }}>
            <button
              className="filter-dropdown-btn"
              onClick={() => setActiveFilterDropdown(activeFilterDropdown === 'stage' ? null : 'stage')}
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 0.75rem', border: '1px solid var(--border-color)', borderRadius: '6px', background: 'var(--bg-primary)', color: 'var(--text-primary)', cursor: 'pointer', fontSize: '0.875rem' }}
            >
              <span className="material-symbols-sharp" style={{ fontSize: '1.125rem' }}>flag</span>
              <span className="filter-label">Stage</span>
              <span className="filter-count" style={{ background: 'var(--bg-secondary)', padding: '0.125rem 0.5rem', borderRadius: '10px', fontSize: '0.75rem', fontWeight: 600 }}>{getStageFilterCountText()}</span>
              <span className="material-symbols-sharp" style={{ fontSize: '1rem', transition: 'transform 0.2s', transform: activeFilterDropdown === 'stage' ? 'rotate(180deg)' : 'rotate(0deg)' }}>expand_more</span>
            </button>
            {activeFilterDropdown === 'stage' && (
              <div className="filter-dropdown-menu" style={{ position: 'absolute', top: '100%', left: 0, marginTop: '0.25rem', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: '8px', boxShadow: 'var(--shadow-lg)', zIndex: 100, minWidth: '200px', overflow: 'hidden' }}>
                <div className="filter-menu-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 1rem', borderBottom: '1px solid var(--border-color)', background: 'var(--bg-secondary)' }}>
                  <span style={{ fontWeight: 600, fontSize: '0.8125rem' }}>Filter by Stage</span>
                  <div className="filter-header-actions" style={{ display: 'flex', gap: '0.5rem' }}>
                    <button onClick={(e) => { e.stopPropagation(); selectAllStages(); }} style={{ border: 'none', background: 'transparent', color: 'var(--primary-color)', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 600 }}>All</button>
                    <button onClick={(e) => { e.stopPropagation(); clearAllStages(); }} style={{ border: 'none', background: 'transparent', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 600 }}>None</button>
                  </div>
                </div>
                <div className="filter-menu-list" style={{ padding: '0.5rem 0' }}>
                  {[
                    { key: 'ACTIVE', label: 'Active', color: '#22c55e' },
                    { key: 'DRAFT', label: 'Draft', color: '#6b7280' },
                    { key: 'PAUSED', label: 'Paused', color: '#f59e0b' },
                    { key: 'CLOSED', label: 'Closed', color: '#ef4444' }
                  ].map(stage => (
                    <label key={stage.key} className="filter-checkbox-item" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.5rem 1rem', cursor: 'pointer', transition: 'background 0.15s' }}>
                      <input
                        type="checkbox"
                        checked={stageFilters[stage.key]}
                        onChange={() => toggleStageFilterOption(stage.key)}
                        style={{ cursor: 'pointer' }}
                      />
                      <span className="status-dot" style={{ width: '8px', height: '8px', borderRadius: '50%', background: stage.color }}></span>
                      <span className="checkbox-label" style={{ flex: 1, fontSize: '0.875rem' }}>{stage.label}</span>
                      <span className="checkbox-count" style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>
                        {jobs.filter(j => (j.stage || 'ACTIVE') === stage.key).length}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Group by Stage Button */}
          <button
            onClick={() => activeGroupings.includes('stage') ? removeGrouping('stage') : addGrouping('stage')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.5rem 0.75rem',
              border: activeGroupings.includes('stage') ? '1px solid var(--primary-color)' : '1px solid var(--border-color)',
              borderRadius: '6px',
              background: activeGroupings.includes('stage') ? 'var(--primary-color)' : 'var(--bg-primary)',
              color: activeGroupings.includes('stage') ? 'white' : 'var(--text-primary)',
              cursor: 'pointer',
              fontSize: '0.875rem',
              transition: 'all 0.15s'
            }}
            title={activeGroupings.includes('stage') ? 'Remove grouping' : 'Group by Stage'}
          >
            <span className="material-symbols-sharp" style={{ fontSize: '1.125rem' }}>workspaces</span>
            <span>Group</span>
          </button>
        </div>

        <div className="filter-bar-right" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {/* Group Indicator */}
          {activeGroupings.length > 0 && (
            <div className="group-indicator" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.375rem 0.75rem', background: 'var(--bg-secondary)', borderRadius: '6px' }}>
              <span className="material-symbols-sharp" style={{ fontSize: '1rem', color: 'var(--primary-color)' }}>workspaces</span>
              <div className="group-levels" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                {activeGroupings.map((columnName, index) => (
                  <span key={columnName} style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                    {index > 0 && <span style={{ color: 'var(--text-tertiary)' }}>→</span>}
                    <div className="group-level-pill" style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', padding: '0.25rem 0.5rem', background: 'var(--primary-color)', color: 'white', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 600 }}>
                      <span>{columnName.charAt(0).toUpperCase() + columnName.slice(1)}</span>
                      <button onClick={() => removeGrouping(columnName)} style={{ border: 'none', background: 'transparent', color: 'white', cursor: 'pointer', padding: 0, display: 'flex', alignItems: 'center' }} title="Remove grouping">
                        <span className="material-symbols-sharp" style={{ fontSize: '0.875rem' }}>close</span>
                      </button>
                    </div>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Results Count */}
          <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>{filteredJobs.length} roles</span>

          {/* Columns Toggle Dropdown */}
          <div className={`columns-toggle ${columnsDropdownOpen ? 'open' : ''}`} ref={columnsRef} style={{ position: 'relative' }}>
            <button
              onClick={() => setColumnsDropdownOpen(!columnsDropdownOpen)}
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 0.75rem', border: '1px solid var(--border-color)', borderRadius: '6px', background: 'var(--bg-primary)', color: 'var(--text-primary)', cursor: 'pointer', fontSize: '0.875rem' }}
            >
              <span className="material-symbols-sharp" style={{ fontSize: '1.125rem' }}>view_column</span>
              Columns
            </button>
            {columnsDropdownOpen && (
              <div style={{ position: 'absolute', top: '100%', right: 0, marginTop: '0.25rem', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: '8px', boxShadow: 'var(--shadow-lg)', zIndex: 100, minWidth: '180px', overflow: 'hidden' }}>
                <div style={{ padding: '0.75rem 1rem', borderBottom: '1px solid var(--border-color)', background: 'var(--bg-secondary)', fontWeight: 600, fontSize: '0.8125rem' }}>Toggle Columns</div>
                <div style={{ padding: '0.5rem 0' }}>
                  {[
                    { key: 'title', label: 'Title' },
                    { key: 'stage', label: 'Stage' },
                    { key: 'mode', label: 'Interview Mode' },
                    { key: 'interviews', label: 'Interviews' },
                    { key: 'completed', label: 'Completed' },
                    { key: 'created', label: 'Created' }
                  ].map(col => (
                    <label key={col.key} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.5rem 1rem', cursor: 'pointer' }}>
                      <input type="checkbox" checked={visibleColumns[col.key]} onChange={() => toggleColumnVisibility(col.key)} />
                      <span style={{ fontSize: '0.875rem' }}>{col.label}</span>
                    </label>
                  ))}
                </div>
                <div style={{ padding: '0.5rem 1rem', borderTop: '1px solid var(--border-color)' }}>
                  <button onClick={showAllColumns} style={{ border: 'none', background: 'transparent', color: 'var(--primary-color)', cursor: 'pointer', fontSize: '0.8125rem', fontWeight: 600 }}>Show All</button>
                </div>
              </div>
            )}
          </div>

          {/* View Toggle */}
          <div style={{ display: 'flex', gap: '0.25rem', background: 'var(--bg-secondary)', padding: '0.25rem', borderRadius: '6px' }}>
            <button
              className={`btn btn-secondary ${viewMode === 'card' ? 'active' : ''}`}
              onClick={() => handleViewModeChange('card')}
              style={{ padding: '0.5rem', borderRadius: '4px' }}
              title="Card View"
            >
              <span className="material-symbols-sharp">grid_view</span>
            </button>
            <button
              className={`btn btn-secondary ${viewMode === 'list' ? 'active' : ''}`}
              onClick={() => handleViewModeChange('list')}
              style={{ padding: '0.5rem', borderRadius: '4px' }}
              title="Table View"
            >
              <span className="material-symbols-sharp">view_list</span>
            </button>
          </div>
        </div>
      </div>

      {/* Jobs Header with Bulk Actions */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 600 }}>
            Available Roles <span style={{ color: 'var(--text-secondary)' }}>({sortedJobs.length})</span>
          </h2>

          {/* Select All */}
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={sortedJobs.length > 0 && sortedJobs.every((j) => selectedJobs.has(j.jobId))}
              onChange={(e) => handleSelectAll(e.target.checked)}
            />
            <span style={{ fontSize: '0.875rem' }}>Select All</span>
          </label>

          {/* Bulk Actions */}
          {selectedJobs.size > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginLeft: '1rem', paddingLeft: '1rem', borderLeft: '1px solid var(--border-color)' }}>
              <div style={{ position: 'relative' }}>
                <button
                  className="btn btn-secondary"
                  onClick={() => setShowStageMenu(!showStageMenu)}
                  title="Change Stage"
                >
                  <span className="material-symbols-sharp">flag</span>
                </button>
                {showStageMenu && (
                  <div style={{
                    position: 'absolute',
                    top: '100%',
                    left: 0,
                    marginTop: '0.25rem',
                    background: 'var(--bg-primary)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '4px',
                    boxShadow: 'var(--shadow-lg)',
                    zIndex: 50,
                    minWidth: '120px'
                  }}>
                    {['DRAFT', 'ACTIVE', 'PAUSED', 'CLOSED'].map(stage => (
                      <button
                        key={stage}
                        onClick={() => {
                          handleBulkChangeStage(stage);
                          setShowStageMenu(false);
                        }}
                        style={{
                          width: '100%',
                          padding: '0.5rem 1rem',
                          textAlign: 'left',
                          border: 'none',
                          background: 'transparent',
                          cursor: 'pointer',
                          fontSize: '0.875rem'
                        }}
                      >
                        {stage.charAt(0) + stage.slice(1).toLowerCase()}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <button
                className="btn btn-secondary"
                onClick={handleBulkDelete}
                title="Delete Selected"
                style={{ color: 'var(--danger-color)' }}
              >
                <span className="material-symbols-sharp">delete</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Jobs Grid/List */}
      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '3rem' }}>
          <div style={{
            width: '2rem',
            height: '2rem',
            border: '3px solid var(--border-color)',
            borderTopColor: 'var(--primary-color)',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite'
          }} />
          <p style={{ marginTop: '1rem', color: 'var(--text-secondary)' }}>Loading roles...</p>
        </div>
      ) : sortedJobs.length === 0 ? (
        <div className="dashboard-card" style={{ textAlign: 'center', padding: '3rem' }}>
          <span className="material-symbols-sharp" style={{ fontSize: '3rem', color: 'var(--text-tertiary)' }}>work_off</span>
          <h3 style={{ margin: '1rem 0 0.5rem' }}>No roles found</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
            {searchQuery || !Object.values(stageFilters).every(v => v)
              ? 'Try adjusting your filters'
              : 'Create your first role to get started'}
          </p>
          <button className="btn btn-primary" onClick={() => navigate('/jobs/new')}>
            <span className="material-symbols-sharp">add</span>
            Create Role
          </button>
        </div>
      ) : viewMode === 'card' ? (
        <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))' }}>
          {sortedJobs.map((job) => (
            <JobCard
              key={job.jobId}
              job={job}
              isSelected={selectedJobs.has(job.jobId)}
              onToggleSelection={toggleJobSelection}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onCopyLink={handleCopyLink}
              onStageChange={handleStageChange}
              generatePublicLink={generatePublicLink}
            />
          ))}
        </div>
      ) : (
        <div className="dashboard-card modern-table" style={{ overflow: 'visible', position: 'relative' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                <th style={{ padding: '0.75rem', textAlign: 'left', width: '40px' }}></th>
                {visibleColumns.title && (
                  <th
                    style={{ padding: '0.75rem', textAlign: 'left', cursor: 'pointer', position: 'relative', userSelect: 'none' }}
                    onClick={(e) => handleHeaderSort('title', e)}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span>TITLE</span>
                      {sortState.column === 'title' && (
                        <span className="material-symbols-sharp" style={{ fontSize: '1rem' }}>
                          {sortState.direction === 'asc' ? 'arrow_upward' : 'arrow_downward'}
                        </span>
                      )}
                      <button className="col-menu-trigger" onClick={(e) => handleColumnMenuOpen('title', e)} style={{ marginLeft: 'auto', border: 'none', background: 'transparent', cursor: 'pointer', padding: '0.25rem', borderRadius: '4px', display: 'flex', alignItems: 'center', opacity: 0.5 }}>
                        <span className="material-symbols-sharp" style={{ fontSize: '1.125rem' }}>more_vert</span>
                      </button>
                    </div>
                    {activeColumnMenu === 'title' && (
                      <div className="col-dropdown" style={{ position: 'fixed', top: `${colMenuPosition.top}px`, left: `${colMenuPosition.left}px`, background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: '8px', boxShadow: 'var(--shadow-lg)', zIndex: 1000, minWidth: '160px', overflow: 'hidden' }}>
                        <button onClick={() => handleSort('title', 'asc')} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.625rem 1rem', border: 'none', background: 'transparent', cursor: 'pointer', fontSize: '0.875rem', textAlign: 'left' }}>
                          <span className="material-symbols-sharp" style={{ fontSize: '1.125rem' }}>arrow_upward</span>Sort A-Z
                        </button>
                        <button onClick={() => handleSort('title', 'desc')} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.625rem 1rem', border: 'none', background: 'transparent', cursor: 'pointer', fontSize: '0.875rem', textAlign: 'left' }}>
                          <span className="material-symbols-sharp" style={{ fontSize: '1.125rem' }}>arrow_downward</span>Sort Z-A
                        </button>
                      </div>
                    )}
                  </th>
                )}
                {visibleColumns.stage && (
                  <th
                    style={{ padding: '0.75rem', textAlign: 'left', width: '120px', cursor: 'pointer', position: 'relative', userSelect: 'none' }}
                    onClick={(e) => handleHeaderSort('stage', e)}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span>STAGE</span>
                      {sortState.column === 'stage' && (
                        <span className="material-symbols-sharp" style={{ fontSize: '1rem' }}>
                          {sortState.direction === 'asc' ? 'arrow_upward' : 'arrow_downward'}
                        </span>
                      )}
                      <button className="col-menu-trigger" onClick={(e) => handleColumnMenuOpen('stage', e)} style={{ marginLeft: 'auto', border: 'none', background: 'transparent', cursor: 'pointer', padding: '0.25rem', borderRadius: '4px', display: 'flex', alignItems: 'center', opacity: 0.5 }}>
                        <span className="material-symbols-sharp" style={{ fontSize: '1.125rem' }}>more_vert</span>
                      </button>
                    </div>
                    {activeColumnMenu === 'stage' && (
                      <div className="col-dropdown" style={{ position: 'fixed', top: `${colMenuPosition.top}px`, left: `${colMenuPosition.left}px`, background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: '8px', boxShadow: 'var(--shadow-lg)', zIndex: 1000, minWidth: '180px', overflow: 'hidden' }}>
                        <button onClick={() => addGrouping('stage')} disabled={activeGroupings.includes('stage') || activeGroupings.length >= 2} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.625rem 1rem', border: 'none', background: 'transparent', cursor: 'pointer', fontSize: '0.875rem', textAlign: 'left', opacity: activeGroupings.includes('stage') ? 0.5 : 1 }}>
                          <span className="material-symbols-sharp" style={{ fontSize: '1.125rem' }}>workspaces</span>Group by Stage
                        </button>
                        <div style={{ height: '1px', background: 'var(--border-color)', margin: '0.25rem 0' }}></div>
                        <button onClick={() => handleSort('stage', 'asc')} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.625rem 1rem', border: 'none', background: 'transparent', cursor: 'pointer', fontSize: '0.875rem', textAlign: 'left' }}>
                          <span className="material-symbols-sharp" style={{ fontSize: '1.125rem' }}>arrow_upward</span>Sort A-Z
                        </button>
                        <button onClick={() => handleSort('stage', 'desc')} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.625rem 1rem', border: 'none', background: 'transparent', cursor: 'pointer', fontSize: '0.875rem', textAlign: 'left' }}>
                          <span className="material-symbols-sharp" style={{ fontSize: '1.125rem' }}>arrow_downward</span>Sort Z-A
                        </button>
                      </div>
                    )}
                  </th>
                )}
                {visibleColumns.mode && (
                  <th
                    style={{ padding: '0.75rem', textAlign: 'left', width: '140px', cursor: 'pointer', position: 'relative', userSelect: 'none' }}
                    onClick={(e) => handleHeaderSort('mode', e)}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span>MODE</span>
                      {sortState.column === 'mode' && (
                        <span className="material-symbols-sharp" style={{ fontSize: '1rem' }}>
                          {sortState.direction === 'asc' ? 'arrow_upward' : 'arrow_downward'}
                        </span>
                      )}
                      <button className="col-menu-trigger" onClick={(e) => handleColumnMenuOpen('mode', e)} style={{ marginLeft: 'auto', border: 'none', background: 'transparent', cursor: 'pointer', padding: '0.25rem', borderRadius: '4px', display: 'flex', alignItems: 'center', opacity: 0.5 }}>
                        <span className="material-symbols-sharp" style={{ fontSize: '1.125rem' }}>more_vert</span>
                      </button>
                    </div>
                    {activeColumnMenu === 'mode' && (
                      <div className="col-dropdown" style={{ position: 'fixed', top: `${colMenuPosition.top}px`, left: `${colMenuPosition.left}px`, background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: '8px', boxShadow: 'var(--shadow-lg)', zIndex: 1000, minWidth: '160px', overflow: 'hidden' }}>
                        <button onClick={() => handleSort('mode', 'asc')} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.625rem 1rem', border: 'none', background: 'transparent', cursor: 'pointer', fontSize: '0.875rem', textAlign: 'left' }}>
                          <span className="material-symbols-sharp" style={{ fontSize: '1.125rem' }}>arrow_upward</span>Sort A-Z
                        </button>
                        <button onClick={() => handleSort('mode', 'desc')} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.625rem 1rem', border: 'none', background: 'transparent', cursor: 'pointer', fontSize: '0.875rem', textAlign: 'left' }}>
                          <span className="material-symbols-sharp" style={{ fontSize: '1.125rem' }}>arrow_downward</span>Sort Z-A
                        </button>
                      </div>
                    )}
                  </th>
                )}
                {visibleColumns.interviews && (
                  <th
                    style={{ padding: '0.75rem', textAlign: 'center', width: '100px', cursor: 'pointer', position: 'relative', userSelect: 'none' }}
                    onClick={(e) => handleHeaderSort('interviews', e)}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                      <span>INTERVIEWS</span>
                      {sortState.column === 'interviews' && (
                        <span className="material-symbols-sharp" style={{ fontSize: '1rem' }}>
                          {sortState.direction === 'asc' ? 'arrow_upward' : 'arrow_downward'}
                        </span>
                      )}
                      <button className="col-menu-trigger" onClick={(e) => handleColumnMenuOpen('interviews', e)} style={{ border: 'none', background: 'transparent', cursor: 'pointer', padding: '0.25rem', borderRadius: '4px', display: 'flex', alignItems: 'center', opacity: 0.5 }}>
                        <span className="material-symbols-sharp" style={{ fontSize: '1.125rem' }}>more_vert</span>
                      </button>
                    </div>
                    {activeColumnMenu === 'interviews' && (
                      <div className="col-dropdown" style={{ position: 'fixed', top: `${colMenuPosition.top}px`, left: `${colMenuPosition.left}px`, background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: '8px', boxShadow: 'var(--shadow-lg)', zIndex: 1000, minWidth: '160px', overflow: 'hidden' }}>
                        <button onClick={() => handleSort('interviews', 'asc')} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.625rem 1rem', border: 'none', background: 'transparent', cursor: 'pointer', fontSize: '0.875rem', textAlign: 'left' }}>
                          <span className="material-symbols-sharp" style={{ fontSize: '1.125rem' }}>arrow_upward</span>Sort Low → High
                        </button>
                        <button onClick={() => handleSort('interviews', 'desc')} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.625rem 1rem', border: 'none', background: 'transparent', cursor: 'pointer', fontSize: '0.875rem', textAlign: 'left' }}>
                          <span className="material-symbols-sharp" style={{ fontSize: '1.125rem' }}>arrow_downward</span>Sort High → Low
                        </button>
                      </div>
                    )}
                  </th>
                )}
                {visibleColumns.completed && (
                  <th
                    style={{ padding: '0.75rem', textAlign: 'center', width: '100px', cursor: 'pointer', position: 'relative', userSelect: 'none' }}
                    onClick={(e) => handleHeaderSort('completed', e)}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                      <span>COMPLETED</span>
                      {sortState.column === 'completed' && (
                        <span className="material-symbols-sharp" style={{ fontSize: '1rem' }}>
                          {sortState.direction === 'asc' ? 'arrow_upward' : 'arrow_downward'}
                        </span>
                      )}
                      <button className="col-menu-trigger" onClick={(e) => handleColumnMenuOpen('completed', e)} style={{ border: 'none', background: 'transparent', cursor: 'pointer', padding: '0.25rem', borderRadius: '4px', display: 'flex', alignItems: 'center', opacity: 0.5 }}>
                        <span className="material-symbols-sharp" style={{ fontSize: '1.125rem' }}>more_vert</span>
                      </button>
                    </div>
                    {activeColumnMenu === 'completed' && (
                      <div className="col-dropdown" style={{ position: 'fixed', top: `${colMenuPosition.top}px`, left: `${colMenuPosition.left}px`, background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: '8px', boxShadow: 'var(--shadow-lg)', zIndex: 1000, minWidth: '160px', overflow: 'hidden' }}>
                        <button onClick={() => handleSort('completed', 'asc')} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.625rem 1rem', border: 'none', background: 'transparent', cursor: 'pointer', fontSize: '0.875rem', textAlign: 'left' }}>
                          <span className="material-symbols-sharp" style={{ fontSize: '1.125rem' }}>arrow_upward</span>Sort Low → High
                        </button>
                        <button onClick={() => handleSort('completed', 'desc')} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.625rem 1rem', border: 'none', background: 'transparent', cursor: 'pointer', fontSize: '0.875rem', textAlign: 'left' }}>
                          <span className="material-symbols-sharp" style={{ fontSize: '1.125rem' }}>arrow_downward</span>Sort High → Low
                        </button>
                      </div>
                    )}
                  </th>
                )}
                {visibleColumns.created && (
                  <th
                    style={{ padding: '0.75rem', textAlign: 'left', width: '120px', cursor: 'pointer', position: 'relative', userSelect: 'none' }}
                    onClick={(e) => handleHeaderSort('created', e)}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span>CREATED</span>
                      {sortState.column === 'created' && (
                        <span className="material-symbols-sharp" style={{ fontSize: '1rem' }}>
                          {sortState.direction === 'asc' ? 'arrow_upward' : 'arrow_downward'}
                        </span>
                      )}
                      <button className="col-menu-trigger" onClick={(e) => handleColumnMenuOpen('created', e)} style={{ marginLeft: 'auto', border: 'none', background: 'transparent', cursor: 'pointer', padding: '0.25rem', borderRadius: '4px', display: 'flex', alignItems: 'center', opacity: 0.5 }}>
                        <span className="material-symbols-sharp" style={{ fontSize: '1.125rem' }}>more_vert</span>
                      </button>
                    </div>
                    {activeColumnMenu === 'created' && (
                      <div className="col-dropdown" style={{ position: 'fixed', top: `${colMenuPosition.top}px`, left: `${colMenuPosition.left}px`, background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: '8px', boxShadow: 'var(--shadow-lg)', zIndex: 1000, minWidth: '180px', overflow: 'hidden' }}>
                        <button onClick={() => handleSort('created', 'asc')} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.625rem 1rem', border: 'none', background: 'transparent', cursor: 'pointer', fontSize: '0.875rem', textAlign: 'left' }}>
                          <span className="material-symbols-sharp" style={{ fontSize: '1.125rem' }}>arrow_upward</span>Sort Oldest First
                        </button>
                        <button onClick={() => handleSort('created', 'desc')} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.625rem 1rem', border: 'none', background: 'transparent', cursor: 'pointer', fontSize: '0.875rem', textAlign: 'left' }}>
                          <span className="material-symbols-sharp" style={{ fontSize: '1.125rem' }}>arrow_downward</span>Sort Newest First
                        </button>
                      </div>
                    )}
                  </th>
                )}
                <th style={{ padding: '0.75rem', textAlign: 'right', width: '80px', position: 'sticky', right: 0, background: 'var(--bg-primary)', boxShadow: '-2px 0 4px rgba(0,0,0,0.05)' }}></th>
              </tr>
            </thead>
            <tbody>
              {activeGroupings.length === 0 ? (
                /* Flat table rendering */
                sortedJobs.map((job) => (
                  <JobTableRow
                    key={job.jobId}
                    job={job}
                    isSelected={selectedJobs.has(job.jobId)}
                    onToggleSelection={toggleJobSelection}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                    onCopyLink={handleCopyLink}
                    generatePublicLink={generatePublicLink}
                    visibleColumns={visibleColumns}
                    activeRowMenu={activeRowMenu}
                    onRowMenuToggle={handleRowMenuToggle}
                    rowMenuPosition={rowMenuPosition}
                    rowMenuFlipUp={rowMenuFlipUp}
                  />
                ))
              ) : (
                /* Grouped table rendering */
                (() => {
                  const groupedData = groupDataHierarchically(sortedJobs, activeGroupings, 0);

                  const renderGroupedRows = (data, level = 0) => {
                    // If it's an array of jobs (leaf level)
                    if (Array.isArray(data)) {
                      return data.map(job => (
                        <JobTableRow
                          key={job.jobId}
                          job={job}
                          isSelected={selectedJobs.has(job.jobId)}
                          onToggleSelection={toggleJobSelection}
                          onEdit={handleEdit}
                          onDelete={handleDelete}
                          onCopyLink={handleCopyLink}
                          generatePublicLink={generatePublicLink}
                          visibleColumns={visibleColumns}
                          activeRowMenu={activeRowMenu}
                          onRowMenuToggle={handleRowMenuToggle}
                          rowMenuPosition={rowMenuPosition}
                          rowMenuFlipUp={rowMenuFlipUp}
                        />
                      ));
                    }

                    // Render group headers and children
                    return Object.keys(data).map(groupName => {
                      const group = data[groupName];
                      const groupId = `group-${level}-${groupName.replace(/\s+/g, '-').toLowerCase()}`;
                      const isCollapsed = collapsedGroups.has(groupId);
                      const itemCount = group.items.length;
                      const { allSelected, someSelected } = getGroupSelectionState(group.items);

                      const stageBadgeColors = {
                        ACTIVE: { bg: '#dcfce7', color: '#166534' },
                        DRAFT: { bg: '#f3f4f6', color: '#374151' },
                        PAUSED: { bg: '#fef3c7', color: '#92400e' },
                        CLOSED: { bg: '#fee2e2', color: '#991b1b' }
                      };
                      const stageStyle = stageBadgeColors[groupName] || { bg: '#f3f4f6', color: '#374151' };

                      return (
                        <React.Fragment key={groupId}>
                          {/* Group Header Row */}
                          <tr
                            className={`group-header-row ${isCollapsed ? 'collapsed' : 'expanded'}`}
                            style={{
                              background: 'var(--bg-secondary)',
                              cursor: 'pointer',
                              borderBottom: '1px solid var(--border-color)'
                            }}
                            onClick={() => toggleGroupCollapse(groupId)}
                          >
                            <td colSpan={2 + Object.values(visibleColumns).filter(Boolean).length} style={{ padding: '0.75rem 1rem' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <span className="material-symbols-sharp" style={{ fontSize: '1.25rem', color: 'var(--text-secondary)', transition: 'transform 0.2s', transform: isCollapsed ? 'rotate(-90deg)' : 'rotate(0deg)' }}>
                                  expand_more
                                </span>
                                <input
                                  type="checkbox"
                                  checked={allSelected}
                                  ref={(el) => { if (el) el.indeterminate = someSelected; }}
                                  onChange={(e) => toggleGroupSelection(group.items, e)}
                                  onClick={(e) => e.stopPropagation()}
                                  style={{ cursor: 'pointer' }}
                                  title="Select all in this group"
                                />
                                <span
                                  style={{
                                    padding: '0.25rem 0.5rem',
                                    fontSize: '0.75rem',
                                    fontWeight: 600,
                                    backgroundColor: stageStyle.bg,
                                    color: stageStyle.color,
                                    borderRadius: '4px'
                                  }}
                                >
                                  {groupName}
                                </span>
                                <span style={{ color: 'var(--text-tertiary)', fontSize: '0.875rem' }}>
                                  {itemCount} {itemCount === 1 ? 'role' : 'roles'}
                                </span>
                              </div>
                            </td>
                          </tr>
                          {/* Group Children */}
                          {!isCollapsed && renderGroupedRows(group.children, level + 1)}
                        </React.Fragment>
                      );
                    });
                  };

                  return renderGroupedRows(groupedData);
                })()
              )}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

// Job Table Row Component
function JobTableRow({
  job,
  isSelected,
  onToggleSelection,
  onEdit,
  onDelete,
  onCopyLink,
  generatePublicLink,
  visibleColumns,
  activeRowMenu,
  onRowMenuToggle,
  rowMenuPosition,
  rowMenuFlipUp
}) {
  // Format date helper
  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  // Mode display helper
  const getModeDisplay = (mode) => {
    const modeMap = {
      'VOICE': 'Voice Only',
      'TEXT': 'Text Only',
      'BOTH': 'Voice & Text'
    };
    return modeMap[mode] || 'Voice & Text';
  };

  const isMenuOpen = activeRowMenu === job.jobId;

  return (
    <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
      <td style={{ padding: '0.75rem' }}>
        <input
          type="checkbox"
          checked={isSelected}
          onChange={() => onToggleSelection(job.jobId)}
        />
      </td>
      {visibleColumns.title && (
        <td style={{ padding: '0.75rem' }}>
          <strong style={{ cursor: 'pointer', color: 'var(--primary-color)' }} onClick={() => onEdit(job.jobId)}>
            {job.jobTitle}
          </strong>
        </td>
      )}
      {visibleColumns.stage && (
        <td style={{ padding: '0.75rem' }}>
          <span className={`badge badge-${(job.stage || 'ACTIVE').toLowerCase()}`}>
            {job.stage || 'ACTIVE'}
          </span>
        </td>
      )}
      {visibleColumns.mode && (
        <td style={{ padding: '0.75rem' }}>
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.375rem',
            fontSize: '0.8125rem',
            color: 'var(--text-secondary)'
          }}>
            <span className="material-symbols-sharp" style={{ fontSize: '1rem' }}>
              {job.interviewMode === 'VOICE' ? 'mic' : job.interviewMode === 'TEXT' ? 'chat' : 'record_voice_over'}
            </span>
            {getModeDisplay(job.interviewMode)}
          </span>
        </td>
      )}
      {visibleColumns.interviews && (
        <td style={{ padding: '0.75rem', textAlign: 'center' }}>
          {(job.completedInterviews || 0) + (job.pendingInterviews || 0)}
        </td>
      )}
      {visibleColumns.completed && (
        <td style={{ padding: '0.75rem', textAlign: 'center' }}>
          <span style={{ color: 'var(--success-color)', fontWeight: 500 }}>
            {job.completedInterviews || 0}
          </span>
        </td>
      )}
      {visibleColumns.created && (
        <td style={{ padding: '0.75rem', fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
          {formatDate(job.createdAt)}
        </td>
      )}
      {/* Frozen Action Column */}
      <td className="row-action-menu" style={{
        padding: '0.75rem',
        textAlign: 'center',
        position: 'sticky',
        right: 0,
        background: 'var(--bg-primary)',
        boxShadow: '-2px 0 4px rgba(0,0,0,0.05)'
      }}>
        <button
          onClick={(e) => onRowMenuToggle(job.jobId, e)}
          style={{
            border: 'none',
            background: isMenuOpen ? 'var(--bg-secondary)' : 'transparent',
            cursor: 'pointer',
            padding: '0.375rem',
            borderRadius: '4px',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'background 0.15s'
          }}
          title="Actions"
        >
          <span className="material-symbols-sharp" style={{ fontSize: '1.25rem' }}>more_vert</span>
        </button>
        {isMenuOpen && (
          <div
            style={{
              position: 'fixed',
              top: rowMenuFlipUp ? 'auto' : `${rowMenuPosition.top}px`,
              bottom: rowMenuFlipUp ? `${window.innerHeight - rowMenuPosition.top + 8}px` : 'auto',
              right: `${rowMenuPosition.right}px`,
              background: 'var(--bg-primary)',
              border: '1px solid var(--border-color)',
              borderRadius: '8px',
              boxShadow: 'var(--shadow-lg)',
              zIndex: 1000,
              minWidth: '160px',
              overflow: 'hidden'
            }}
          >
            <button
              onClick={() => onEdit(job.jobId)}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: '0.625rem',
                padding: '0.625rem 1rem',
                border: 'none',
                background: 'transparent',
                cursor: 'pointer',
                fontSize: '0.875rem',
                textAlign: 'left',
                color: 'var(--text-primary)'
              }}
            >
              <span className="material-symbols-sharp" style={{ fontSize: '1.125rem' }}>visibility</span>
              View Details
            </button>
            <button
              onClick={() => onCopyLink(generatePublicLink(job))}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: '0.625rem',
                padding: '0.625rem 1rem',
                border: 'none',
                background: 'transparent',
                cursor: 'pointer',
                fontSize: '0.875rem',
                textAlign: 'left',
                color: 'var(--text-primary)'
              }}
            >
              <span className="material-symbols-sharp" style={{ fontSize: '1.125rem' }}>content_copy</span>
              Copy Link
            </button>
            <div style={{ height: '1px', background: 'var(--border-color)', margin: '0.25rem 0' }}></div>
            <button
              onClick={() => onDelete(job.jobId)}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: '0.625rem',
                padding: '0.625rem 1rem',
                border: 'none',
                background: 'transparent',
                cursor: 'pointer',
                fontSize: '0.875rem',
                textAlign: 'left',
                color: 'var(--danger-color)'
              }}
            >
              <span className="material-symbols-sharp" style={{ fontSize: '1.125rem' }}>delete</span>
              Delete
            </button>
          </div>
        )}
      </td>
    </tr>
  );
}

// Job Card Component
function JobCard({ job, isSelected, onToggleSelection, onEdit, onDelete, onCopyLink, onStageChange, generatePublicLink }) {
  const publicLink = generatePublicLink(job);

  const stageBadgeColors = {
    ACTIVE: { bg: '#dcfce7', color: '#166534' },
    DRAFT: { bg: '#f3f4f6', color: '#374151' },
    PAUSED: { bg: '#fef3c7', color: '#92400e' },
    CLOSED: { bg: '#fee2e2', color: '#991b1b' }
  };

  const stageStyle = stageBadgeColors[job.stage || 'ACTIVE'];

  return (
    <div
      className="dashboard-card"
      style={{
        padding: '1.25rem',
        border: isSelected ? '2px solid var(--primary-color)' : '1px solid var(--border-color)',
        cursor: 'pointer'
      }}
      onClick={() => onEdit(job.jobId)}
    >
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flex: 1 }}>
          <input
            type="checkbox"
            checked={isSelected}
            onChange={(e) => {
              e.stopPropagation();
              onToggleSelection(job.jobId);
            }}
            onClick={(e) => e.stopPropagation()}
          />
          <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 600 }}>{job.jobTitle}</h3>
        </div>
        <span
          style={{
            padding: '0.25rem 0.5rem',
            fontSize: '0.75rem',
            fontWeight: 600,
            backgroundColor: stageStyle.bg,
            color: stageStyle.color,
            borderRadius: '4px'
          }}
        >
          {job.stage || 'ACTIVE'}
        </span>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem', marginBottom: '1rem' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--primary-color)' }}>
            {(job.completedInterviews || 0) + (job.pendingInterviews || 0)}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Total</div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--warning-color)' }}>
            {job.pendingInterviews || 0}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Pending</div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--success-color)' }}>
            {job.completedInterviews || 0}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Completed</div>
        </div>
      </div>

      {/* Self-Service Link */}
      <div style={{ marginBottom: '1rem', padding: '0.75rem', background: 'var(--bg-secondary)', borderRadius: '4px' }}>
        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>Apply Link:</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div style={{
            flex: 1,
            fontSize: '0.8rem',
            color: 'var(--text-primary)',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap'
          }}>
            {publicLink}
          </div>
          <button
            className="btn btn-secondary"
            onClick={(e) => {
              e.stopPropagation();
              onCopyLink(publicLink);
            }}
            style={{ padding: '0.25rem 0.5rem' }}
            title="Copy link"
          >
            <span className="material-symbols-sharp" style={{ fontSize: '1rem' }}>content_copy</span>
          </button>
        </div>
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <button
          className="btn btn-primary"
          onClick={(e) => {
            e.stopPropagation();
            onEdit(job.jobId);
          }}
          style={{ flex: 1 }}
        >
          <span className="material-symbols-sharp">visibility</span>
          View Details
        </button>
        <button
          className="btn btn-secondary"
          onClick={(e) => {
            e.stopPropagation();
            onDelete(job.jobId);
          }}
          title="Delete"
        >
          <span className="material-symbols-sharp">delete</span>
        </button>
      </div>
    </div>
  );
}

export default Jobs;
