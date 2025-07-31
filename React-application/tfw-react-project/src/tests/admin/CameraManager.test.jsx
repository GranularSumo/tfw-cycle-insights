import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import CameraManager from '../../components/Admin/CameraManager.jsx';
import { StationsContext } from '../../contexts/StationsContext';

const mockStations = [
    {
        id: 1,
        name: "Cardiff",
        capacity: 50,
        localAuthorityId: 1
    },
    {
        id: 2,
        name: "Newport",
        capacity: 25,
        localAuthorityId: 2
    }
];

const mockCameras = [
    {
        id: 1,
        stationId: 1,
        preferredModel: "YOLOv8"
    },
    {
        id: 2,
        stationId: 1,
        preferredModel: null
    }
];

const mockContextValue = {
    stations: mockStations
};

//Mock the dropdown filter used in the manager
vi.mock('../../components/DropdownFilter/DropdownFilter', () => ({
    default: ({ options, onSelect, selectedOption }) => (
        <select
            data-testid="station-dropdown"
            onChange={(e) => {
                const selectedId = e.target.value === 'null' ? null : parseInt(e.target.value);
                const option = options.find(opt => opt.id?.toString() === e.target.value) || { id: null };
                onSelect(option);
            }}
        >
            {options.map((option, index) => (
                <option key={index} value={option.id}>
                    {option.name}
                </option>
            ))}
        </select>
    )
}));

beforeEach(() => {
    global.fetch = vi.fn((url, options) => {
        if (url === '/api/stations/1/cameras') {
            return Promise.resolve({
                ok: true,
                json: () => Promise.resolve(mockCameras),
            });
        }
        if (url === '/api/stations/2/cameras') {
            return Promise.resolve({
                ok: true,
                json: () => Promise.resolve([]),
            });
        }
        return Promise.resolve({
            ok: true,
            json: () => Promise.resolve({}),
        });
    });

    global.confirm = vi.fn(() => true);
    global.alert = vi.fn();
});

afterEach(() => {
    vi.resetAllMocks();
});

const renderCameraManager = () => {
    return render(
        <StationsContext.Provider value={mockContextValue}>
            <CameraManager />
        </StationsContext.Provider>
    );
};

describe('CameraManager Component', () => {
    test('showElements', async () => {
        renderCameraManager();
        
        expect(screen.getByText('Camera Manager')).toBeInTheDocument();
        expect(screen.getByTestId('station-dropdown')).toBeInTheDocument();
        expect(screen.getByText('Add Camera')).toBeInTheDocument();
        expect(screen.getByText('Delete Camera')).toBeInTheDocument();
        
        expect(screen.getByText('Add Camera')).toBeDisabled();
        expect(screen.getByText('Delete Camera')).toBeDisabled();
    });

    test('selectStation', async () => {
        renderCameraManager();
        
        const dropdown = screen.getByTestId('station-dropdown');
        fireEvent.change(dropdown, { target: { value: '1' } });

        await waitFor(() => {
            expect(global.fetch).toHaveBeenCalledWith('/api/stations/1/cameras');
        });

        await waitFor(() => {
            expect(screen.getByText(/Cameras for/)).toBeInTheDocument();
            expect(screen.getByText('2 camera(s) found')).toBeInTheDocument();
        });
    });

    test('loadCameras', async () => {
        renderCameraManager();
        
        const dropdown = screen.getByTestId('station-dropdown');
        fireEvent.change(dropdown, { target: { value: '1' } });

        await waitFor(() => {
            expect(screen.getByText('Camera 1 (YOLOv8)')).toBeInTheDocument();
            expect(screen.getByText('Camera 2 (No model set)')).toBeInTheDocument();
        });
    });

    test('stationWithNoCameras', async () => {
        renderCameraManager();
        
        const dropdown = screen.getByTestId('station-dropdown');
        fireEvent.change(dropdown, { target: { value: '2' } });

        await waitFor(() => {
            expect(global.fetch).toHaveBeenCalledWith('/api/stations/2/cameras');
        });

        await waitFor(() => {
            expect(screen.getByText('No cameras found for this station')).toBeInTheDocument();
        });
    });

    test('enableAddCamera', async () => {
        renderCameraManager();
        
        expect(screen.getByText('Add Camera')).toBeDisabled();

        const dropdown = screen.getByTestId('station-dropdown');
        fireEvent.change(dropdown, { target: { value: '1' } });

        await waitFor(() => {
            expect(screen.getByText('Add Camera')).not.toBeDisabled();
        });
    });

    test('enableDeleteCamera', async () => {
        renderCameraManager();
        
        const dropdown = screen.getByTestId('station-dropdown');
        fireEvent.change(dropdown, { target: { value: '1' } });

        await waitFor(() => {
            expect(screen.getByText('Camera 1 (YOLOv8)')).toBeInTheDocument();
        });

        expect(screen.getByText('Delete Camera')).toBeDisabled();

        const cameraSelect = screen.getByDisplayValue('-- Select Camera to Delete --');
        fireEvent.change(cameraSelect, { target: { value: '1' } });

        await waitFor(() => {
            expect(screen.getByText('Delete Camera')).not.toBeDisabled();
        });
    });

    test('clearCamerasOnStationChange', async () => {
        renderCameraManager();
        
        const dropdown = screen.getByTestId('station-dropdown');
        fireEvent.change(dropdown, { target: { value: '1' } });

        await waitFor(() => {
            expect(screen.getByText('2 camera(s) found')).toBeInTheDocument();
        });

        const cameraSelect = screen.getByDisplayValue('-- Select Camera to Delete --');
        fireEvent.change(cameraSelect, { target: { value: '1' } });

        await waitFor(() => {
            expect(screen.getByText('Delete Camera')).not.toBeDisabled();
        });

        fireEvent.change(dropdown, { target: { value: '2' } });

        await waitFor(() => {
            expect(screen.getByText('No cameras found for this station')).toBeInTheDocument();
            expect(screen.getByText('Delete Camera')).toBeDisabled();
        });
    });

    test('handleAddCamera', async () => {
        global.fetch = vi.fn((url, options) => {
            if (url === '/api/stations/1/cameras' && !options) {
                return Promise.resolve({
                    ok: true,
                    json: () => Promise.resolve(mockCameras),
                });
            }
            if (url === '/api/cameras' && options.method === 'POST') {
                return Promise.resolve({
                    ok: true,
                    json: () => Promise.resolve({ id: 3, stationId: 1 }),
                });
            }
            if (url === '/api/stations/1/cameras' && !options) {
                return Promise.resolve({
                    ok: true,
                    json: () => Promise.resolve([...mockCameras, { id: 3, stationId: 1, preferredModel: null }]),
                });
            }
        });

        renderCameraManager();
        
        const dropdown = screen.getByTestId('station-dropdown');
        fireEvent.change(dropdown, { target: { value: '1' } });

        await waitFor(() => {
            expect(screen.getByText('Add Camera')).not.toBeDisabled();
        });

        const addButton = screen.getByText('Add Camera');
        fireEvent.click(addButton);

        await waitFor(() => {
            expect(global.fetch).toHaveBeenCalledWith('/api/cameras', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    stationId: 1,
                    preferredModel: null,
                }),
            });
            expect(global.alert).toHaveBeenCalledWith('Camera successfully added');
        });
    });

    test('buttonDisabledWhenNoStation', async () => {
        renderCameraManager();
        
        expect(screen.getByText('Add Camera')).toBeDisabled();
    });

    test('handleDeleteCamera', async () => {
        global.fetch = vi.fn((url, options) => {
            if (url === '/api/stations/1/cameras' && !options) {
                return Promise.resolve({
                    ok: true,
                    json: () => Promise.resolve(mockCameras),
                });
            }
            if (url === '/api/cameras/1' && options.method === 'DELETE') {
                return Promise.resolve({
                    ok: true,
                    json: () => Promise.resolve({}),
                });
            }
            if (url === '/api/stations/1/cameras' && !options) {
                return Promise.resolve({
                    ok: true,
                    json: () => Promise.resolve([mockCameras[1]]),
                });
            }
        });

        renderCameraManager();
        
        const dropdown = screen.getByTestId('station-dropdown');
        fireEvent.change(dropdown, { target: { value: '1' } });

        await waitFor(() => {
            expect(screen.getByText('Camera 1 (YOLOv8)')).toBeInTheDocument();
        });

        const cameraSelect = screen.getByDisplayValue('-- Select Camera to Delete --');
        fireEvent.change(cameraSelect, { target: { value: '1' } });

        await waitFor(() => {
            expect(screen.getByText('Delete Camera')).not.toBeDisabled();
        });

        const deleteButton = screen.getByText('Delete Camera');
        fireEvent.click(deleteButton);

        await waitFor(() => {
            expect(global.confirm).toHaveBeenCalledWith('Please confirm removal of Camera 1');
            expect(global.fetch).toHaveBeenCalledWith('/api/cameras/1', {
                method: 'DELETE',
            });
            expect(global.alert).toHaveBeenCalledWith('Camera successfully removed');
        });
    });

    test('buttonDisabledWhenNoCameraSelected', async () => {
        renderCameraManager();
        
        const dropdown = screen.getByTestId('station-dropdown');
        fireEvent.change(dropdown, { target: { value: '1' } });

        await waitFor(() => {
            expect(screen.getByText('Camera 1 (YOLOv8)')).toBeInTheDocument();
        });

        const deleteButton = screen.getByText('Delete Camera');
        expect(deleteButton).toBeDisabled();
    });

    test('handleCameraFetchError', async () => {
        global.fetch = vi.fn((url) => {
            if (url === '/api/stations/1/cameras') {
                return Promise.resolve({
                    ok: false,
                });
            }
        });

        renderCameraManager();
        
        const dropdown = screen.getByTestId('station-dropdown');
        fireEvent.change(dropdown, { target: { value: '1' } });

        await waitFor(() => {
            expect(screen.getByText('No cameras found for this station')).toBeInTheDocument();
        });
    });

    test('handleAddCameraError', async () => {
        global.fetch = vi.fn((url, options) => {
            if (url === '/api/stations/1/cameras' && !options) {
                return Promise.resolve({
                    ok: true,
                    json: () => Promise.resolve(mockCameras),
                });
            }
            if (url === '/api/cameras' && options.method === 'POST') {
                return Promise.resolve({
                    ok: false,
                    json: () => Promise.resolve({ message: 'Server error' }),
                });
            }
        });

        renderCameraManager();
        
        const dropdown = screen.getByTestId('station-dropdown');
        fireEvent.change(dropdown, { target: { value: '1' } });

        await waitFor(() => {
            expect(screen.getByText('Add Camera')).not.toBeDisabled();
        });

        const addButton = screen.getByText('Add Camera');
        fireEvent.click(addButton);

        await waitFor(() => {
            expect(global.alert).toHaveBeenCalledWith('Failed to add camera');
        });
    });

    test('handleDeleteCameraError', async () => {
        global.fetch = vi.fn((url, options) => {
            if (url === '/api/stations/1/cameras' && !options) {
                return Promise.resolve({
                    ok: true,
                    json: () => Promise.resolve(mockCameras),
                });
            }
            if (url === '/api/cameras/1' && options.method === 'DELETE') {
                return Promise.resolve({
                    ok: false,
                    json: () => Promise.resolve({ message: 'Server error' }),
                });
            }
        });

        renderCameraManager();
        
        const dropdown = screen.getByTestId('station-dropdown');
        fireEvent.change(dropdown, { target: { value: '1' } });

        await waitFor(() => {
            expect(screen.getByText('Camera 1 (YOLOv8)')).toBeInTheDocument();
        });

        const cameraSelect = screen.getByDisplayValue('-- Select Camera to Delete --');
        fireEvent.change(cameraSelect, { target: { value: '1' } });

        const deleteButton = screen.getByText('Delete Camera');
        fireEvent.click(deleteButton);

        await waitFor(() => {
            expect(global.alert).toHaveBeenCalledWith('Failed to delete camera: Server error');
        });
    });

    test('resetCameraSelectionOnStationChange', async () => {
        renderCameraManager();
        
        const dropdown = screen.getByTestId('station-dropdown');
        fireEvent.change(dropdown, { target: { value: '1' } });

        await waitFor(() => {
            expect(screen.getByText('Camera 1 (YOLOv8)')).toBeInTheDocument();
        });

        const cameraSelect = screen.getByDisplayValue('-- Select Camera to Delete --');
        fireEvent.change(cameraSelect, { target: { value: '1' } });
        fireEvent.change(dropdown, { target: { value: '2' } });

        await waitFor(() => {
            expect(screen.getByText('Delete Camera')).toBeDisabled();
        });
    });
});