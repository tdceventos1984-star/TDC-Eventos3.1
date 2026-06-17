import { EventInfo, Registration } from './types';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

function mapEventRow(row: any): EventInfo {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    type: row.type,
    startDate: row.start_date ?? row.startDate,
    endDate: row.end_date ?? row.endDate,
    location: row.location,
    capacity: row.capacity,
    status: row.status,
    createdAt: row.created_at ?? row.createdAt,
    updatedAt: row.updated_at ?? row.updatedAt,
  };
}

function mapRegistrationRow(row: any): Registration {
  return {
    id: row.id,
    eventId: row.event_id ?? row.eventId,
    userId: row.user_id ?? row.userId,
    registrationDate: row.registration_date ?? row.registrationDate,
    status: row.status,
    checkInAt: row.check_in_at ?? row.checkInAt,
  };
}

export class EventsService {
  static async getEvents(): Promise<EventInfo[]> {
    if (!isSupabaseConfigured()) {
      console.warn('Supabase not configured. Returning empty events list.');
      return [];
    }
    const { data, error } = await supabase
      .from('events')
      .select('*')
      .order('start_date', { ascending: true });

    if (error) {
      console.error('Error fetching events:', error);
      throw error;
    }
    return (data || []).map(mapEventRow);
  }

  static async getEventDetails(eventId: string): Promise<EventInfo | null> {
    if (!isSupabaseConfigured()) {
      console.warn('Supabase not configured. Returning null event details.');
      return null;
    }
    const { data, error } = await supabase
      .from('events')
      .select('*')
      .eq('id', eventId)
      .single();

    if (error) {
      console.error(`Error fetching event details for ${eventId}:`, error);
      return null;
    }
    return data ? mapEventRow(data) : null;
  }

  static async registerParticipant(eventId: string, userId: string): Promise<Registration> {
    if (!isSupabaseConfigured()) {
      console.warn('Supabase not configured. Simulating participant registration.');
      return {
        id: Math.random().toString(36).substr(2, 9),
        eventId,
        userId,
        registrationDate: new Date().toISOString(),
        status: 'PENDING',
      };
    }
    const insertData = {
      event_id: eventId,
      user_id: userId,
      registration_date: new Date().toISOString(),
      status: 'PENDING'
    };
    const { data, error } = await supabase
      .from('registrations')
      .insert([insertData])
      .select()
      .single();

    if (error) {
       console.error('Error registering participant:', error);
       throw error;
    }
    return mapRegistrationRow(data);
  }

  static async performCheckIn(registrationId: string): Promise<void> {
    if (!isSupabaseConfigured()) {
      console.warn('Supabase not configured. Simulating check-in.');
      return;
    }
    const { error } = await supabase
      .from('registrations')
      .update({ check_in_at: new Date().toISOString(), status: 'CONFIRMED' })
      .eq('id', registrationId);

    if (error) {
      console.error('Error performing check-in:', error);
      throw error;
    }
  }
}

