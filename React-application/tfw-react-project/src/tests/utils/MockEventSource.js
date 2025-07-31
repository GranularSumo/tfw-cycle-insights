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

        //register the instance so that it can be used externally
        MockEventSource.instance.push(this);
    }

    //simulate receiving a server-side event
    send(data) {
        if (this.closed) return;
        if (this.onmessage) {
            this.onmessage({data: JSON.stringify(data)});
        }
    }

    //simulate receiving and error from the stream
    triggerError(error) {
        if (this.onerror) this.onerror(error);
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
MockEventSource.instances = [];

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