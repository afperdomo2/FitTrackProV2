'use client';

import type { Key } from '@heroui/react';
import {
  Autocomplete,
  EmptyState,
  Label,
  ListBox,
  SearchField,
  Tag,
  TagGroup,
  useFilter,
} from '@heroui/react';
import { COMMON_SECONDARY_MUSCLES } from '../constants';

interface SecondaryMusclesInputProps {
  value: string[];
  onChange: (value: string[]) => void;
}

const items = COMMON_SECONDARY_MUSCLES.map((name) => ({
  id: name,
  name,
}));

export function SecondaryMusclesInput({ value, onChange }: SecondaryMusclesInputProps) {
  const { contains } = useFilter({ sensitivity: 'base' });

  const onRemoveTags = (keys: Set<Key>) => {
    onChange(value.filter((key) => !keys.has(key)));
  };

  return (
    <div className="flex flex-col gap-2">
      <Label>Músculos secundarios</Label>
      <Autocomplete
        allowsEmptyCollection
        placeholder="Buscar y seleccionar..."
        selectionMode="multiple"
        value={value}
        onChange={(keys) => onChange(Array.from((keys as Iterable<Key> | null) ?? []) as string[])}
      >
        <Autocomplete.Trigger>
          <Autocomplete.Value>
            {({ defaultChildren, isPlaceholder, state }) => {
              if (isPlaceholder || state.selectedItems.length === 0) {
                return defaultChildren;
              }

              const selectedItemsKeys = state.selectedItems.map((item: { key: Key }) => item.key);

              return (
                <TagGroup size="sm" onRemove={onRemoveTags}>
                  <TagGroup.List>
                    {selectedItemsKeys.map((selectedItemKey: Key) => {
                      const item = items.find((s) => s.id === selectedItemKey);

                      if (!item) return null;

                      return (
                        <Tag key={item.id} id={item.id}>
                          {item.name}
                        </Tag>
                      );
                    })}
                  </TagGroup.List>
                </TagGroup>
              );
            }}
          </Autocomplete.Value>
          <Autocomplete.ClearButton />
          <Autocomplete.Indicator />
        </Autocomplete.Trigger>
        <Autocomplete.Popover>
          <Autocomplete.Filter filter={contains}>
            <SearchField autoFocus name="search" variant="secondary">
              <SearchField.Group>
                <SearchField.SearchIcon />
                <SearchField.Input placeholder="Buscar músculo..." />
                <SearchField.ClearButton />
              </SearchField.Group>
            </SearchField>
            <ListBox
              className="max-h-[280px] overflow-y-auto"
              renderEmptyState={() => <EmptyState>No se encontraron resultados</EmptyState>}
            >
              {items.map((item) => (
                <ListBox.Item key={item.id} id={item.id} textValue={item.name}>
                  {item.name}
                  <ListBox.ItemIndicator />
                </ListBox.Item>
              ))}
            </ListBox>
          </Autocomplete.Filter>
        </Autocomplete.Popover>
      </Autocomplete>
    </div>
  );
}
