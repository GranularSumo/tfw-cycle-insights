import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import DropdownFilter from '../components/DropdownFilter/DropdownFilter';

vi.mock('../components/DropdownFilter/DropdownFilter.css', () => ({}));

describe('DropdownFilter', () => {
    const mockOnSelect = vi.fn();
    const defaultProps = {
    filterType: 'Location',
    options: ['Option 1', 'Option 2', 'Option 3'],
    onSelect: mockOnSelect,
    selectedOption: null
    };

    beforeEach(() => {
        mockOnSelect.mockClear();
        });

    test('renders dropdown', () => {
        render(<DropdownFilter {...defaultProps} />);
    
        expect(screen.getByText('Select Location')).toBeInTheDocument();
        expect(screen.getByRole('button')).toHaveClass('dropdown-toggle');
    });

    test('show selected option in button', () => {
        render(<DropdownFilter {...defaultProps} selectedOption="Option 1" />);
        
        expect(screen.getByText('Option 1')).toBeInTheDocument();
        expect(screen.queryByText('Select Location')).not.toBeInTheDocument();
    });

    test('toggles dropdown visibility when button is clicked', () => {
        render(<DropdownFilter {...defaultProps} />);
        
        const button = screen.getByRole('button');
        expect(screen.queryByRole('list')).not.toBeInTheDocument();

        fireEvent.click(button);
        expect(screen.getByRole('list')).toBeInTheDocument();
        expect(screen.getByRole('list')).toHaveClass('dropdown-menu');

        fireEvent.click(button);
        expect(screen.queryByRole('list')).not.toBeInTheDocument();
    });

    test('displays all options in dropdown when open', () => {
        render(<DropdownFilter {...defaultProps} />);
        
        fireEvent.click(screen.getByRole('button'));
        
        expect(screen.getByText('Option 1')).toBeInTheDocument();
        expect(screen.getByText('Option 2')).toBeInTheDocument();
        expect(screen.getByText('Option 3')).toBeInTheDocument();
        
        const listItems = screen.getAllByRole('listitem');
        expect(listItems).toHaveLength(3);
    });

    test('closes dropdown when option is clicked', () => {
        render(<DropdownFilter {...defaultProps} />);
        
        fireEvent.click(screen.getByRole('button'));
        expect(screen.getByRole('list')).toBeInTheDocument();
        
        fireEvent.click(screen.getByText('Option 2'));
        
        expect(mockOnSelect).toHaveBeenCalledTimes(1);
        expect(mockOnSelect).toHaveBeenCalledWith('Option 2');
        expect(screen.queryByRole('list')).not.toBeInTheDocument();
    });

    test('handles object options with names', () => {
        const objectOptions = [
            { id: 1, name: 'Test 1' },
            { id: 2, name: 'Test 2' }
        ];
        
        render(<DropdownFilter
        {...defaultProps}
        options={objectOptions}
        selectedOption={objectOptions[0]}
        />);
        
        expect(screen.getByText('Test 1')).toBeInTheDocument();
        
        fireEvent.click(screen.getByRole('button'));
        expect(screen.getByText('Test 2')).toBeInTheDocument();
    });

    test('handles null selectedOption', () => {
        render(<DropdownFilter {...defaultProps} selectedOption={null} />);
        
        expect(screen.getByText('Select Location')).toBeInTheDocument();
    });

    test('handles undefined selectedOption', () => {
        render(<DropdownFilter {...defaultProps} selectedOption={undefined} />);
        
        expect(screen.getByText('Select Location')).toBeInTheDocument();
    });


    test('maintains multiple dropdowns independently', () => {
        const { rerender } = render(<DropdownFilter {...defaultProps} />);
        
        fireEvent.click(screen.getByRole('button'));
        expect(screen.getByRole('list')).toBeInTheDocument();
        
        rerender(<DropdownFilter {...defaultProps} filterType="Category" />);
        
        expect(screen.getByRole('list')).toBeInTheDocument();
        expect(screen.getByText('Select Category')).toBeInTheDocument();
    });
});
