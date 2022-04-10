class EventEmitter {
  private events: any = {};

  public dispatch(event: string, data?: any) {
    if (!this.events[event]) return;

    this.events[event].forEach((callback: (_?: any) => any) => callback(data));
  }

  public subscribe(event: string, callback: (_?: any) => any) {
    if (!this.events[event]) {
      this.events[event] = [];
    }

    this.events[event].push(callback);
  }

  public unsubscribe(event: string) {
    if (!this.events[event]) return;

    delete this.events[event];
  }
}

export default new EventEmitter();
