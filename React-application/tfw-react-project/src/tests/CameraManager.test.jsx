import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import CameraManager from '../components/Admin/CameraManager.jsx';
import { StationsContext } from '../contexts/StationsContext.js';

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
        name: "Camera 1",
        stationId: 1,
        calibrated: true
    },
    {
        id: 2,
        name: "Camera 2",
        stationId: 1,
        calibrated: false
    }
];

const mockContextValue = {
    stations: mockStations
};

//Mock the dropdown filter used in the manager
vi.mock('../components/DropdownFilter/DropdownFilter', () => ({
    default: ({ options, onSelect }) => (
        <select
            data-testid="station-dropdown"
            onChange={(e) => {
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
    global.fetch = vi.fn((url) => {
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
    
    global.prompt = vi.fn(() => "Test Camera");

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
        expect(screen.getByText('Select Station')).toBeInTheDocument();
        expect(screen.getByText('Choose a station to manage its cameras')).toBeInTheDocument();
        
        // Check dashboard overview elements
        expect(screen.getByText('Active Stations')).toBeInTheDocument();
        expect(screen.getByText('Total Cameras')).toBeInTheDocument();
        expect(screen.getByText('Calibrated')).toBeInTheDocument();
        expect(screen.getByText('Need Calibrating')).toBeInTheDocument();
    });

    test('selectStation', async () => {
        renderCameraManager();
        
        const dropdown = screen.getByTestId('station-dropdown');
        fireEvent.change(dropdown, { target: { value: '1' } });

        await waitFor(() => {
            expect(global.fetch).toHaveBeenCalledWith('/api/stations/1/cameras');
        });

        await waitFor(() => {
            expect(screen.getByText('Cameras')).toBeInTheDocument();
            expect(screen.getByText('2 cameras registered at Cardiff')).toBeInTheDocument();
            expect(screen.getByText('Add Camera')).toBeInTheDocument();
        });
    });

    test('loadCameras', async () => {
        renderCameraManager();
        
        const dropdown = screen.getByTestId('station-dropdown');
        fireEvent.change(dropdown, { target: { value: '1' } });

        await waitFor(() => {
            expect(screen.getByText('Camera 1')).toBeInTheDocument();
            expect(screen.getByText('Camera 2')).toBeInTheDocument();
            expect(screen.getByText('Calibrated')).toBeInTheDocument();
            expect(screen.getByText('Not Calibrated')).toBeInTheDocument();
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
            expect(screen.getByText('No cameras available for this station')).toBeInTheDocument();
        });
    });

    test('enableAddCamera', async () => {
        renderCameraManager();
        
        // Add Camera button should not be visible initially
        expect(screen.queryByText('Add Camera')).not.toBeInTheDocument();

        const dropdown = screen.getByTestId('station-dropdown');
        fireEvent.change(dropdown, { target: { value: '1' } });

        await waitFor(() => {
            expect(screen.getByText('Add Camera')).toBeInTheDocument();
            expect(screen.getByText('Add Camera')).not.toBeDisabled();
        });
    });

    test('showDeleteButtonsOnCameraCards', async () => {
        renderCameraManager();
        
        const dropdown = screen.getByTestId('station-dropdown');
        fireEvent.change(dropdown, { target: { value: '1' } });

        await waitFor(() => {
            expect(screen.getByText('Camera 1')).toBeInTheDocument();
        });

        // Check that delete buttons are present on camera cards
        const deleteButtons = screen.getAllByTitle('Remove camera');
        expect(deleteButtons).toHaveLength(2); // One for each camera
    });

    test('clearCamerasOnStationChange', async () => {
        renderCameraManager();
        
        const dropdown = screen.getByTestId('station-dropdown');
        fireEvent.change(dropdown, { target: { value: '1' } });

        await waitFor(() => {
            expect(screen.getByText('2 cameras registered at Cardiff')).toBeInTheDocument();
        });

        // Click on a camera to select it
        const camera1 = screen.getByText('Camera 1');
        fireEvent.click(camera1);

        await waitFor(() => {
            expect(screen.getByText('Currently Selected Camera')).toBeInTheDocument();
        });

        // Change to different station
        fireEvent.change(dropdown, { target: { value: '2' } });

        await waitFor(() => {
            expect(screen.getByText('No cameras available for this station')).toBeInTheDocument();
            expect(screen.queryByText('Currently Selected Camera')).not.toBeInTheDocument();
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
                    json: () => Promise.resolve([...mockCameras, { id: 3, name: 'Test Camera', stationId: 1, calibrated: false }]),
                });
            }
        });

        renderCameraManager();
        
        const dropdown = screen.getByTestId('station-dropdown');
        fireEvent.change(dropdown, { target: { value: '1' } });

        await waitFor(() => {
            expect(screen.getByText('Add Camera')).toBeInTheDocument();
        });

        const addButton = screen.getByText('Add Camera');
        fireEvent.click(addButton);

        await waitFor(() => {
            expect(global.fetch).toHaveBeenCalledWith('/api/cameras', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    stationId: 1,
                    name: 'Test Camera',
                }),
            });
            expect(global.alert).toHaveBeenCalledWith('Camera successfully added');
        });
    });

    test('noCamerasSectionWhenNoStation', async () => {
        renderCameraManager();
        
        // Camera section should not be visible when no station is selected
        expect(screen.queryByText('Add Camera')).not.toBeInTheDocument();
        expect(screen.queryByText('Cameras')).not.toBeInTheDocument();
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
            // Refetch cameras after deleting
            if (url === '/api/stations/1/cameras' && !options) {
                return Promise.resolve({
                    ok: true,
                    json: () => Promise.resolve([mockCameras[1]]), // Only second camera remains
                });
            }
        });

        renderCameraManager();
        
        const dropdown = screen.getByTestId('station-dropdown');
        fireEvent.change(dropdown, { target: { value: '1' } });

        await waitFor(() => {
            expect(screen.getByText('Camera 1')).toBeInTheDocument();
        });

        // Click the delete button on the first camera card
        const deleteButtons = screen.getAllByTitle('Remove camera');
        fireEvent.click(deleteButtons[0]);

        await waitFor(() => {
            expect(global.confirm).toHaveBeenCalledWith('Please confirm removal of Camera 1');
            expect(global.fetch).toHaveBeenCalledWith('/api/cameras/1', {
                method: 'DELETE',
            });
            expect(global.alert).toHaveBeenCalledWith('Camera successfully removed');
        });
    });

    test('cameraSelection', async () => {
        renderCameraManager();
        
        const dropdown = screen.getByTestId('station-dropdown');
        fireEvent.change(dropdown, { target: { value: '1' } });

        await waitFor(() => {
            expect(screen.getByText('Camera 1')).toBeInTheDocument();
        });

        // Initially no camera should be selected
        expect(screen.queryByText('Currently Selected Camera')).not.toBeInTheDocument();
        
        // Click on a camera to select it
        const camera1 = screen.getByText('Camera 1');
        fireEvent.click(camera1);
        
        await waitFor(() => {
            expect(screen.getByText('Currently Selected Camera')).toBeInTheDocument();
        });
    });

    test('handleCameraFetchError', async () => {
        global.fetch = vi.fn((url) => {
            if (url === '/api/stations/1/cameras') {
                return Promise.resolve({
                    ok: false,
                });
            }
            return Promise.resolve({
                ok: true,
                json: () => Promise.resolve([]),
            });
        });

        renderCameraManager();
        
        const dropdown = screen.getByTestId('station-dropdown');
        fireEvent.change(dropdown, { target: { value: '1' } });

        await waitFor(() => {
            expect(screen.getByText('No cameras available for this station')).toBeInTheDocument();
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
            expect(screen.getByText('Add Camera')).toBeInTheDocument();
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
            expect(screen.getByText('Camera 1')).toBeInTheDocument();
        });

        const deleteButtons = screen.getAllByTitle('Remove camera');
        fireEvent.click(deleteButtons[0]);

        await waitFor(() => {
            expect(global.alert).toHaveBeenCalledWith('Failed to delete camera: Server error');
        });
    });

    test('resetCameraSelectionOnStationChange', async () => {
        renderCameraManager();
        
        const dropdown = screen.getByTestId('station-dropdown');
        fireEvent.change(dropdown, { target: { value: '1' } });

        await waitFor(() => {
            expect(screen.getByText('Camera 1')).toBeInTheDocument();
        });

        // Select a camera
        const camera1 = screen.getByText('Camera 1');
        fireEvent.click(camera1);

        await waitFor(() => {
            expect(screen.getByText('Currently Selected Camera')).toBeInTheDocument();
        });

        // Change station
        fireEvent.change(dropdown, { target: { value: '2' } });

        await waitFor(() => {
            expect(screen.queryByText('Currently Selected Camera')).not.toBeInTheDocument();
        });
    });
});