
import { format, addHours, isAfter, isBefore, isSameDay, parseISO } from 'date-fns';

export interface ScheduleEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  duration: string;
  type: 'inspection' | 'meeting' | 'deadline';
  location?: string;
  assignedTo?: string;
  priority: 'High' | 'Medium' | 'Low';
  coordinates?: { lat: number; lng: number };
}

export interface SchedulingSuggestion {
  suggestedTime: string;
  reason: string;
  confidence: number;
  alternativeSlots: string[];
}

export interface Conflict {
  id: string;
  type: 'overlap' | 'travel_time' | 'overload' | 'availability';
  description: string;
  severity: 'high' | 'medium' | 'low';
  affectedEvents: string[];
  resolution?: string;
}

// Mock coordinates for demonstration
const mockLocations: Record<string, { lat: number; lng: number }> = {
  'Seattle': { lat: 47.6062, lng: -122.3321 },
  'Bellevue': { lat: 47.6101, lng: -122.2015 },
  'Redmond': { lat: 47.6740, lng: -122.1215 },
  'Kirkland': { lat: 47.6815, lng: -122.2087 },
  'Bothell': { lat: 47.7540, lng: -122.2054 },
  'Renton': { lat: 47.4829, lng: -122.2171 }
};

export const generateSchedulingSuggestions = (
  newEvent: Partial<ScheduleEvent>,
  existingEvents: ScheduleEvent[],
  assignedTo: string
): SchedulingSuggestion => {
  const personEvents = existingEvents.filter(event => event.assignedTo === assignedTo);
  const targetDate = newEvent.date!;
  const eventDuration = parseInt(newEvent.duration?.split(' ')[0] || '1');
  
  // Find optimal time slots based on existing schedule
  const suggestions: string[] = [];
  const workingHours = ['09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00'];
  
  for (const hour of workingHours) {
    const hasConflict = personEvents.some(event => 
      isSameDay(parseISO(event.date), parseISO(targetDate)) && 
      event.time === hour
    );
    
    if (!hasConflict) {
      suggestions.push(hour);
    }
  }
  
  // Analyze geographic clustering for travel optimization
  let geoScore = 0;
  if (newEvent.location && mockLocations[newEvent.location]) {
    const dayEvents = personEvents.filter(event => 
      isSameDay(parseISO(event.date), parseISO(targetDate))
    );
    
    if (dayEvents.length > 0) {
      // Calculate average distance to other events on the same day
      const avgDistance = dayEvents.reduce((sum, event) => {
        if (event.location && mockLocations[event.location]) {
          const distance = calculateDistance(
            mockLocations[newEvent.location!],
            mockLocations[event.location]
          );
          return sum + distance;
        }
        return sum;
      }, 0) / dayEvents.length;
      
      geoScore = Math.max(0, 100 - avgDistance); // Higher score for closer locations
    }
  }
  
  // Workload analysis
  const workloadScore = Math.max(0, 100 - (personEvents.length * 10));
  
  // Priority-based scheduling
  const priorityScore = newEvent.priority === 'High' ? 90 : 
                       newEvent.priority === 'Medium' ? 70 : 50;
  
  const confidence = Math.round((geoScore + workloadScore + priorityScore) / 3);
  
  return {
    suggestedTime: suggestions[0] || '14:00',
    reason: `Optimized for ${geoScore > 50 ? 'travel efficiency, ' : ''}workload balance${priorityScore > 70 ? ', and high priority' : ''}`,
    confidence,
    alternativeSlots: suggestions.slice(1, 4)
  };
};

export const detectSchedulingConflicts = (events: ScheduleEvent[]): Conflict[] => {
  const conflicts: Conflict[] = [];
  
  // Group events by person and date
  const eventsByPersonAndDate = events.reduce((acc, event) => {
    const key = `${event.assignedTo}-${event.date}`;
    if (!acc[key]) acc[key] = [];
    acc[key].push(event);
    return acc;
  }, {} as Record<string, ScheduleEvent[]>);
  
  // Check for time overlaps and overloads
  Object.entries(eventsByPersonAndDate).forEach(([key, dayEvents]) => {
    const [person] = key.split('-');
    
    // Sort events by time
    const sortedEvents = dayEvents.sort((a, b) => a.time.localeCompare(b.time));
    
    // Check for overlaps
    for (let i = 0; i < sortedEvents.length - 1; i++) {
      const current = sortedEvents[i];
      const next = sortedEvents[i + 1];
      
      const currentEnd = addHours(
        parseISO(`${current.date}T${current.time}`),
        parseInt(current.duration.split(' ')[0])
      );
      const nextStart = parseISO(`${next.date}T${next.time}`);
      
      if (isAfter(currentEnd, nextStart)) {
        conflicts.push({
          id: `overlap-${current.id}-${next.id}`,
          type: 'overlap',
          description: `Time overlap between "${current.title}" and "${next.title}"`,
          severity: 'high',
          affectedEvents: [current.id, next.id],
          resolution: 'Reschedule one of the conflicting events'
        });
      }
      
      // Check travel time between locations
      if (current.location && next.location && 
          mockLocations[current.location] && mockLocations[next.location]) {
        const distance = calculateDistance(
          mockLocations[current.location],
          mockLocations[next.location]
        );
        const travelTime = Math.ceil(distance / 30); // Assume 30 km/h average speed
        const timeBetween = (nextStart.getTime() - currentEnd.getTime()) / (1000 * 60 * 60);
        
        if (travelTime > timeBetween) {
          conflicts.push({
            id: `travel-${current.id}-${next.id}`,
            type: 'travel_time',
            description: `Insufficient travel time (${Math.round(timeBetween * 60)}min) between ${current.location} and ${next.location}`,
            severity: 'medium',
            affectedEvents: [current.id, next.id],
            resolution: `Allow ${travelTime * 60}min travel time`
          });
        }
      }
    }
    
    // Check for workload overload
    if (dayEvents.length > 6) {
      conflicts.push({
        id: `overload-${person}-${dayEvents[0].date}`,
        type: 'overload',
        description: `${person} has ${dayEvents.length} events scheduled - potential overload`,
        severity: 'medium',
        affectedEvents: dayEvents.map(e => e.id),
        resolution: 'Consider redistributing some events to other team members'
      });
    }
  });
  
  return conflicts;
};

export const optimizeScheduleRouting = (events: ScheduleEvent[]): ScheduleEvent[] => {
  // Group events by person and date
  const eventsByPersonAndDate = events.reduce((acc, event) => {
    const key = `${event.assignedTo}-${event.date}`;
    if (!acc[key]) acc[key] = [];
    acc[key].push(event);
    return acc;
  }, {} as Record<string, ScheduleEvent[]>);
  
  const optimizedEvents: ScheduleEvent[] = [];
  
  Object.values(eventsByPersonAndDate).forEach(dayEvents => {
    if (dayEvents.length <= 1) {
      optimizedEvents.push(...dayEvents);
      return;
    }
    
    // Optimize routing using a simple nearest neighbor approach
    const eventsWithCoords = dayEvents.filter(event => 
      event.location && mockLocations[event.location]
    );
    
    if (eventsWithCoords.length === 0) {
      optimizedEvents.push(...dayEvents);
      return;
    }
    
    const optimized = [...eventsWithCoords];
    const remaining = [...eventsWithCoords];
    const route = [remaining.shift()!];
    
    while (remaining.length > 0) {
      const current = route[route.length - 1];
      let nearest = remaining[0];
      let minDistance = Infinity;
      
      remaining.forEach(event => {
        if (current.location && event.location && 
            mockLocations[current.location] && mockLocations[event.location]) {
          const distance = calculateDistance(
            mockLocations[current.location],
            mockLocations[event.location]
          );
          if (distance < minDistance) {
            minDistance = distance;
            nearest = event;
          }
        }
      });
      
      route.push(nearest);
      remaining.splice(remaining.indexOf(nearest), 1);
    }
    
    // Reassign times based on optimized route
    const startTime = 9; // 9 AM
    route.forEach((event, index) => {
      const newTime = `${String(startTime + index * 2).padStart(2, '0')}:00`;
      optimizedEvents.push({
        ...event,
        time: newTime
      });
    });
    
    // Add events without locations
    dayEvents.filter(event => !event.location || !mockLocations[event.location])
      .forEach(event => optimizedEvents.push(event));
  });
  
  return optimizedEvents;
};

const calculateDistance = (coord1: { lat: number; lng: number }, coord2: { lat: number; lng: number }): number => {
  const R = 6371; // Earth's radius in km
  const dLat = (coord2.lat - coord1.lat) * Math.PI / 180;
  const dLng = (coord2.lng - coord1.lng) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(coord1.lat * Math.PI / 180) * Math.cos(coord2.lat * Math.PI / 180) *
    Math.sin(dLng/2) * Math.sin(dLng/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
};
