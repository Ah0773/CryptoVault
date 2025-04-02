/**
 * Performance Monitoring Module
 * 
 * This module provides functions to track and report Core Web Vitals
 * and other performance metrics for the MoonVault application.
 */

import { trackError } from './monitoring';
import { isProduction } from './env-config';

// Define Web Vitals metrics interfaces
interface WebVitalMetric {
  id: string;
  name: string;
  value: number;
  rating: 'good' | 'needs-improvement' | 'poor';
  delta: number;
  navigationType?: string;
}

// Performance thresholds for Core Web Vitals
const VITALS_THRESHOLDS = {
  LCP: {
    good: 2500,
    poor: 4000
  },
  FID: {
    good: 100,
    poor: 300
  },
  CLS: {
    good: 0.1,
    poor: 0.25
  },
  TTFB: {
    good: 800,
    poor: 1800
  },
  FCP: {
    good: 1800,
    poor: 3000
  }
};

// Store for performance marks
const performanceMarks: Record<string, number> = {};

/**
 * Initialize performance monitoring
 */
export function initPerformanceMonitoring(): void {
  if (typeof window === 'undefined') return;
  
  try {
    // Only install monitoring in the browser
    if (typeof window !== 'undefined') {
      console.log('[Performance] Initializing performance monitoring');
      
      // Setup observer for Largest Contentful Paint
      setupLCPObserver();
      
      // Setup observer for Cumulative Layout Shift
      setupCLSObserver();
      
      // Monitor navigation timing
      captureNavigationTiming();

      // Register First Input Delay listener
      registerFIDListener();
    }
  } catch (error) {
    trackError(error as Error, 'low', {
      component: 'performance-monitor',
      action: 'init'
    });
  }
}

/**
 * Setup observer for Largest Contentful Paint
 */
function setupLCPObserver(): void {
  try {
    let lcpValue = 0;
    
    const lcpObserver = new PerformanceObserver((entryList) => {
      const entries = entryList.getEntries();
      const lastEntry = entries[entries.length - 1];
      lcpValue = lastEntry.startTime;
      
      // Report LCP when the page is fully loaded or when the user interacts
      if (document.readyState === 'complete') {
        reportWebVital('LCP', lcpValue);
      }
    });
    
    lcpObserver.observe({ type: 'largest-contentful-paint', buffered: true });
    
    // Also report on page unload to ensure we get the final value
    window.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden' && lcpValue > 0) {
        reportWebVital('LCP', lcpValue);
      }
    });
  } catch (error) {
    trackError(error as Error, 'low', {
      component: 'performance-monitor',
      action: 'setupLCPObserver'
    });
  }
}

/**
 * Setup observer for Cumulative Layout Shift
 */
function setupCLSObserver(): void {
  try {
    let clsValue = 0;
    let clsEntries: PerformanceEntry[] = [];
    let sessionValue = 0;
    let sessionEntries: PerformanceEntry[] = [];
    let lastTime = 0;
    const entryVisibilityTimeout = 1000;
    
    const clsObserver = new PerformanceObserver((entryList) => {
      const entries = entryList.getEntries();
      
      entries.forEach(entry => {
        // If the entry isn't part of the current session, start a new session
        if (lastTime && entry.startTime - lastTime > entryVisibilityTimeout) {
          // If the session value is higher than the current CLS value, update
          if (sessionValue > clsValue) {
            clsValue = sessionValue;
            clsEntries = sessionEntries;
          }
          
          // Reset session data
          sessionValue = 0;
          sessionEntries = [];
        }
        
        // Add current entry to the session
        sessionValue += (entry as any).value;
        sessionEntries.push(entry);
        
        // Update last time
        lastTime = entry.startTime;
      });
    });
    
    clsObserver.observe({ type: 'layout-shift', buffered: true });
    
    // Report on visibility change
    window.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        // Check latest session
        if (sessionValue > clsValue) {
          clsValue = sessionValue;
          clsEntries = sessionEntries;
        }
        
        // Report final CLS value
        if (clsValue > 0) {
          reportWebVital('CLS', clsValue);
        }
      }
    });
  } catch (error) {
    trackError(error as Error, 'low', {
      component: 'performance-monitor',
      action: 'setupCLSObserver'
    });
  }
}

/**
 * Register First Input Delay listener
 */
function registerFIDListener(): void {
  try {
    const fidObserver = new PerformanceObserver((entryList) => {
      const entries = entryList.getEntries();
      entries.forEach(entry => {
        // FID is first-input's processingStart - startTime
        const value = (entry as any).processingStart - entry.startTime;
        reportWebVital('FID', value);
      });
    });
    
    fidObserver.observe({ type: 'first-input', buffered: true });
  } catch (error) {
    trackError(error as Error, 'low', {
      component: 'performance-monitor',
      action: 'registerFIDListener'
    });
  }
}

/**
 * Capture Navigation Timing metrics
 */
function captureNavigationTiming(): void {
  try {
    // Wait for the page to fully load
    window.addEventListener('load', () => {
      setTimeout(() => {
        if (performance && performance.getEntriesByType) {
          const navEntry = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
          
          if (navEntry) {
            // Time to First Byte
            const ttfb = navEntry.responseStart - navEntry.requestStart;
            reportWebVital('TTFB', ttfb);
            
            // First Contentful Paint - measured via Paint Timing API
            const paintEntries = performance.getEntriesByType('paint');
            const fcpEntry = paintEntries.find(entry => entry.name === 'first-contentful-paint');
            
            if (fcpEntry) {
              reportWebVital('FCP', fcpEntry.startTime);
            }
            
            // Capture general navigation metrics
            const metrics = {
              domInteractive: navEntry.domInteractive,
              domContentLoaded: navEntry.domContentLoadedEventEnd,
              loadComplete: navEntry.loadEventEnd,
              domSize: document.body ? document.body.innerHTML.length : 0
            };
            
            // Log and potentially send to analytics
            console.log('[Performance] Navigation metrics:', metrics);
          }
        }
      }, 0);
    });
  } catch (error) {
    trackError(error as Error, 'low', {
      component: 'performance-monitor',
      action: 'captureNavigationTiming'
    });
  }
}

/**
 * Report a Web Vital metric
 */
function reportWebVital(name: string, value: number): void {
  try {
    const thresholds = (VITALS_THRESHOLDS as any)[name];
    let rating: 'good' | 'needs-improvement' | 'poor' = 'good';
    
    if (thresholds) {
      if (value > thresholds.poor) {
        rating = 'poor';
      } else if (value > thresholds.good) {
        rating = 'needs-improvement';
      }
    }
    
    const metric: WebVitalMetric = {
      id: `${name}-${Date.now()}`,
      name,
      value,
      rating,
      delta: 0, // Not tracked for simplicity
      navigationType: getNavigationType()
    };
    
    // Log the metric
    const emojiMap: Record<string, string> = {
      'good': '✅',
      'needs-improvement': '⚠️',
      'poor': '❌'
    };
    
    console.log(
      `[Performance] ${name}: ${Math.round(value)}ms ${emojiMap[rating]} (${rating})`
    );
    
    // Send to analytics in production
    if (isProduction) {
      // Example: sendToAnalytics(metric);
    }
  } catch (error) {
    trackError(error as Error, 'low', {
      component: 'performance-monitor',
      action: 'reportWebVital'
    });
  }
}

/**
 * Get the navigation type (navigation, reload, back_forward, prerender)
 */
function getNavigationType(): string {
  if (performance && performance.getEntriesByType) {
    const navEntries = performance.getEntriesByType('navigation');
    if (navEntries.length > 0) {
      return (navEntries[0] as PerformanceNavigationTiming).type;
    }
  }
  
  // Fallback to the older navigation type API
  if (performance && (performance as any).navigation) {
    const navTypes = ['navigate', 'reload', 'back_forward', 'prerender'];
    return navTypes[(performance as any).navigation.type] || 'unknown';
  }
  
  return 'unknown';
}

/**
 * Mark a performance point - for custom measurements
 */
export function markPerformance(name: string): void {
  try {
    const timestamp = performance.now();
    performanceMarks[name] = timestamp;
    
    // Also use the Performance API if available
    if (performance && performance.mark) {
      performance.mark(name);
    }
    
    return;
  } catch (error) {
    trackError(error as Error, 'low', {
      component: 'performance-monitor',
      action: 'markPerformance'
    });
  }
}

/**
 * Measure time between two marks
 */
export function measurePerformance(startName: string, endName: string, label?: string): number {
  try {
    const startTime = performanceMarks[startName];
    const endTime = performanceMarks[endName];
    
    if (!startTime || !endTime) {
      console.warn(`[Performance] Missing marks for measurement: ${startName} -> ${endName}`);
      return -1;
    }
    
    const duration = endTime - startTime;
    
    // Use the Performance API if available
    if (performance && performance.measure) {
      try {
        performance.measure(
          label || `${startName} to ${endName}`,
          startName,
          endName
        );
      } catch (e) {
        // Some browsers might throw if the marks don't exist
        console.warn(`[Performance] Error creating measure: ${e}`);
      }
    }
    
    // Log the measurement
    console.log(`[Performance] ${label || `${startName} → ${endName}`}: ${duration.toFixed(2)}ms`);
    
    return duration;
  } catch (error) {
    trackError(error as Error, 'low', {
      component: 'performance-monitor',
      action: 'measurePerformance'
    });
    return -1;
  }
}

/**
 * Get all performance measurements
 */
export function getAllMeasurements(): Record<string, number> {
  const result: Record<string, number> = {};
  
  if (performance && performance.getEntriesByType) {
    const measures = performance.getEntriesByType('measure');
    
    measures.forEach(measure => {
      result[measure.name] = measure.duration;
    });
  }
  
  return result;
}

/**
 * Clear all performance marks and measures
 */
export function clearPerformanceMarks(): void {
  try {
    // Clear our internal store
    for (const key in performanceMarks) {
      delete performanceMarks[key];
    }
    
    // Clear Performance API entries if available
    if (performance) {
      if (performance.clearMarks) {
        performance.clearMarks();
      }
      if (performance.clearMeasures) {
        performance.clearMeasures();
      }
    }
  } catch (error) {
    trackError(error as Error, 'low', {
      component: 'performance-monitor',
      action: 'clearPerformanceMarks'
    });
  }
}

export default {
  initPerformanceMonitoring,
  markPerformance,
  measurePerformance,
  getAllMeasurements,
  clearPerformanceMarks
};