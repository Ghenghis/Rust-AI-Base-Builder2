/**
 * Enhanced Event Handling System
 * Ensures UI elements correctly respond to all user interactions
 */

export interface EventHandlerOptions {
  preventDefault?: boolean;
  stopPropagation?: boolean;
  debounceMs?: number;
  throttleMs?: number;
}

export class EnhancedEventHandler {
  private static debounceTimers = new Map<string, NodeJS.Timeout>();
  private static throttleTimers = new Map<string, number>();

  /**
   * Enhanced click handler with proper error handling
   */
  static handleClick(
    callback: (event: React.MouseEvent) => void | Promise<void>,
    options: EventHandlerOptions = {}
  ) {
    return async (event: React.MouseEvent) => {
      try {
        if (options.preventDefault) {
          event.preventDefault();
        }
        if (options.stopPropagation) {
          event.stopPropagation();
        }

        // Debounce if specified
        if (options.debounceMs) {
          const key = callback.toString();
          if (this.debounceTimers.has(key)) {
            clearTimeout(this.debounceTimers.get(key)!);
          }
          
          const timer = setTimeout(() => {
            callback(event);
            this.debounceTimers.delete(key);
          }, options.debounceMs);
          
          this.debounceTimers.set(key, timer);
          return;
        }

        // Throttle if specified
        if (options.throttleMs) {
          const key = callback.toString();
          const now = Date.now();
          const lastCall = this.throttleTimers.get(key) || 0;
          
          if (now - lastCall < options.throttleMs) {
            return;
          }
          
          this.throttleTimers.set(key, now);
        }

        await callback(event);
      } catch (error) {
        console.error('Event handler error:', error);
        // Optionally show user-friendly error message
      }
    };
  }

  /**
   * Enhanced form submission handler
   */
  static handleSubmit(
    callback: (event: React.FormEvent) => void | Promise<void>,
    options: EventHandlerOptions = { preventDefault: true }
  ) {
    return async (event: React.FormEvent) => {
      try {
        if (options.preventDefault) {
          event.preventDefault();
        }
        if (options.stopPropagation) {
          event.stopPropagation();
        }

        await callback(event);
      } catch (error) {
        console.error('Form submission error:', error);
      }
    };
  }

  /**
   * Enhanced input change handler
   */
  static handleChange(
    callback: (event: React.ChangeEvent<HTMLInputElement>) => void,
    options: EventHandlerOptions = {}
  ) {
    return (event: React.ChangeEvent<HTMLInputElement>) => {
      try {
        if (options.debounceMs) {
          const key = `${callback.toString()}_${event.target.name}`;
          if (this.debounceTimers.has(key)) {
            clearTimeout(this.debounceTimers.get(key)!);
          }
          
          const timer = setTimeout(() => {
            callback(event);
            this.debounceTimers.delete(key);
          }, options.debounceMs);
          
          this.debounceTimers.set(key, timer);
          return;
        }

        callback(event);
      } catch (error) {
        console.error('Input change error:', error);
      }
    };
  }
}
