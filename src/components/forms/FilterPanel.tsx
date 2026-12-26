import React from 'react';
import { RotateCcw } from 'lucide-react';
import { ELECTION_CATEGORIES } from '../../constants';
import type { ElectionAccessType, ElectionCategory } from '../../types';
import { Select } from './Select';
import { Button } from '../common/Button';
import type { ElectionFilterCriteria } from '../../utils/filters';

interface FilterPanelProps {
  criteria: ElectionFilterCriteria;
  onChange: (next: Partial<ElectionFilterCriteria>) => void;
  onReset: () => void;
  hasActiveFilters: boolean;
}

export const FilterPanel: React.FC<FilterPanelProps> = ({
  criteria,
  onChange,
  onReset,
  hasActiveFilters,
}) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
      <Select
        label="Category"
        value={criteria.category}
        onChange={(event) => onChange({ category: event.target.value as ElectionCategory | 'all' })}
        options={[
          { value: 'all', label: 'All Categories' },
          ...ELECTION_CATEGORIES.map((cat) => ({ value: cat.id, label: cat.label })),
        ]}
      />

      <Select
        label="Access"
        value={criteria.accessType}
        onChange={(event) =>
          onChange({ accessType: event.target.value as ElectionAccessType | 'all' })
        }
        options={[
          { value: 'all', label: 'Any Access Type' },
          { value: 'public', label: 'Public' },
          { value: 'private_invite', label: 'Invite Only' },
          { value: 'access_key', label: 'Access Key' },
        ]}
      />

      <Select
        label="Sort by"
        value={criteria.sortBy}
        onChange={(event) =>
          onChange({ sortBy: event.target.value as ElectionFilterCriteria['sortBy'] })
        }
        options={[
          { value: 'soonest', label: 'Status & Schedule' },
          { value: 'newest', label: 'Recently Added' },
          { value: 'title', label: 'Title (A–Z)' },
        ]}
      />

      <div className="flex sm:justify-end">
        <Button
          variant="outline"
          size="md"
          onClick={onReset}
          disabled={!hasActiveFilters}
          leftIcon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
          className="h-11 w-full sm:w-auto"
        >
          Reset filters
        </Button>
      </div>
    </div>
  );
};
