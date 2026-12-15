import { useState } from 'react';
import {
  Badge,
  Button,
  MenuFooter,
  MenuToggle,
  Select,
  SelectList,
  SelectOption,
} from '@patternfly/react-core';
import { FilterIcon } from '@patternfly/react-icons';

interface CustomerFilterProps {
  customers: string[];
  selected: string[]; // empty = all customers
  onChange: (customers: string[]) => void;
}

// Checkbox multi-select to filter the host table by one or more customers.
export function CustomerFilter({ customers, selected, onChange }: CustomerFilterProps) {
  const [isOpen, setIsOpen] = useState(false);

  // Tick/untick a customer; the menu stays open so several can be picked.
  const toggleCustomer = (customer: string) =>
    onChange(
      selected.includes(customer) ? selected.filter((c) => c !== customer) : [...selected, customer],
    );

  const label =
    selected.length === 0 ? 'All customers' : selected.length === 1 ? selected[0] : 'Customers';

  return (
    <Select
      role="menu"
      isOpen={isOpen}
      selected={selected}
      onSelect={(_e, value) => toggleCustomer(String(value))}
      onOpenChange={setIsOpen}
      toggle={(toggleRef) => (
        <MenuToggle
          ref={toggleRef}
          icon={<FilterIcon />}
          onClick={() => setIsOpen(!isOpen)}
          isExpanded={isOpen}
          aria-label="Filter by customer"
          badge={selected.length > 1 ? <Badge isRead>{selected.length}</Badge> : undefined}
          style={{ minWidth: '14rem' }}
        >
          {label}
        </MenuToggle>
      )}
    >
      <SelectList aria-label="Customers">
        {customers.map((c) => (
          <SelectOption key={c} value={c} hasCheckbox isSelected={selected.includes(c)}>
            {c}
          </SelectOption>
        ))}
      </SelectList>
      <MenuFooter>
        <Button variant="link" isInline isDisabled={selected.length === 0} onClick={() => onChange([])}>
          Clear selection
        </Button>
      </MenuFooter>
    </Select>
  );
}
