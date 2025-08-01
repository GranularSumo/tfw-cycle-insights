import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import FileNameInput from '../components/Filters/FileNameInput/fileNameInput.jsx';

describe('StationFilter Component', () => {
    const defaultName = 'demoFileInputNameNo.1';
    let onFileNameChange;

    beforeEach(() => {
        onFileNameChange = vi.fn();
    });

    it('render input with given filename and placeholder without .csv', () => {
        render(
            <FileNameInput
                fileName="my_report"
                defaultName={defaultName}
                onFileNameChange={onFileNameChange}
            />
        );
        const userFileNameInput = screen.getByRole('textbox');
        expect(userFileNameInput.value).toBe('my_report');
        //placenholder should remove .csv
        expect(userFileNameInput).toHaveAttribute('placeholder', defaultName.replace('.csv', ''));

        //check that .csv span exists
        expect(screen.getByText('.csv')).toBeInTheDocument();
    });

    it('Check that onFileNameChange returns new value when entered', async () => {
        render(
            <FileNameInput
                fileName="" //New filename
                defaultName={defaultName}
                onFileNameChange={onFileNameChange}
            />
        );
        const userFileNameInput = screen.getByRole('textbox');
        await userEvent.clear(userFileNameInput);
        const typed = "new_name";
        await userEvent.type(userFileNameInput, typed);

        //Expect onFileNameChange to be called with each new keyStroke
        expect(onFileNameChange).toHaveBeenCalledTimes(typed.length);

        //Checks each call to onFileNameChange for each keyStroke should return ['n','e','w','_','n','a','m','e']
        const calledWith = onFileNameChange.mock.calls.map(call => call[0]);
        expect(calledWith).toEqual(typed.split(''));
    })

    //Ensure textfile name of 30 is not exceeded
    it('ensure that maxlength 30 is enforced', async () => {
        render(
            <FileNameInput
                fileName=""
                defaultName={defaultName}
                onFileNameChange={onFileNameChange}
            />
        );

        const input = screen.getByRole('textbox');
        expect(input).toHaveAttribute('maxLength', '30');
    });
});