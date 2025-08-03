/**
 * Minimal mock of eventSource function in useSensorStationOccupancyStream
 * Mimics the EventSource API so that the hook/useSensorStationOccupancyStream can use it to mock
 *  - Exposes the onmessage and onerror handlers
 *  - allows for send events from the server-side to be simulated
 *  - provides close() for cleanup
 *
 *  - anyone can use this when testsing SSE connections
 *   (Only if you SSE shares the same components as the constructor)
 */
export class MockEventSource {
    constructor(url) {
        this.url = url;
        this.onmessage = null;
        this.onerror = null;
        this.closed = false;
        this.listeners = new Map(); //map eventType

        //register the instance so that it can be used externally
        MockEventSource.instance.push(this);
    }

    addEventListener(type, handler) {
        if(!this.listeners.has(type)) {
            this.listeners.set(type, []);
        }
        this.listeners.get(type).push(handler);
    }

    removeEventListener(type, handler) {
        const index = this.listeners.get(type);
        if (!index) return;
        this.listeners.set(type, index.filter(h => h !== handler));
    }

    //simulate receiving a server-side event (default message)
    send(data) {
        if (this.closed) return;
        const evt = {data: JSON.stringify(data)};

        //get default message
        if (this.onmessage) {
            this.onmessage(evt);
        }

        const occupancyListeners = this.listeners.get('occupancy') || [];
        for (const handler of occupancyListeners) {
            handler(evt);
        }
    }


    //simulate receiving and error from the stream
    triggerError(error) {
        if (this.onerror) this.onerror(error)
        const errorListeners = this.listeners.get('error') || [];
        for (const handler of errorListeners) {
            handler(error);
        }
    }

    //mimic closing the event
    close(){
        this.closed = true;
    }

    //helper methods for tests:

    //reset the eventSource mock instance
    static resetAll(){
        MockEventSource.instance = [];
    }

    //return the most recent mockEventSource
    static latest(){
        return MockEventSource.instance[MockEventSource.instance.length - 1];
    }

    //return a copy of the array that returns all mock instance
    static all(){
        return [...MockEventSource.instance];
    }
}

//store the created mockEventSource
MockEventSource.instance = [];

//Make the method globally available so that the data can be parsed to other test methods
export function mockEventSourceGlobal(){
    const RealEventSource = globalThis.EventSource;
    globalThis.EventSource = function(url){
        return new MockEventSource(url);
    };

    return () => {
        if (RealEventSource) globalThis.EventSource = RealEventSource;
        else delete globalThis.EventSource;
    }
}