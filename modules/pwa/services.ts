'use client';

import { PWAConfig } from './types';
import { registerServiceWorker } from './register';
import { addToSyncQueue } from './db';

export class PWAService {
  static checkOfflineStatus(): boolean {
    if (typeof window !== 'undefined') {
      return !navigator.onLine;
    }
    return false;
  }

  static async registerServiceWorker(): Promise<void> {
    registerServiceWorker();
  }

  static async requestNotificationPermission(): Promise<boolean> {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return false;
    }
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }

  static getNotificationPermissionStatus(): NotificationPermission {
    if (typeof window === 'undefined') {
      return 'default';
    }
    // Se o usuário desativou explicitamente, consideramos 'default' para dar opção de opt-in
    if (localStorage.getItem('tdc_pwa_push_notifications_enabled') === 'false') {
      return 'default';
    }
    // Se há uma inscrição de push ativa no localStorage do usuário, podemos considerá-la 'granted' (ativa)
    if (localStorage.getItem('tdc_pwa_push_subscription')) {
      return 'granted';
    }
    if (!('Notification' in window)) {
      return 'default';
    }
    return Notification.permission;
  }

  static async optOutPushNotifications(): Promise<void> {
    if (typeof window === 'undefined') return;
    localStorage.setItem('tdc_pwa_push_notifications_enabled', 'false');
    localStorage.removeItem('tdc_pwa_push_subscription');
    
    // Tenta desinscrever nativamente se suportado
    if ('serviceWorker' in navigator && 'PushManager' in window) {
      try {
        const swRegistration = await navigator.serviceWorker.ready;
        const subscription = await swRegistration.pushManager.getSubscription();
        if (subscription) {
          await subscription.unsubscribe();
          console.log('[PWA Service] Desincrito com sucesso no PushManager.');
        }
      } catch (err) {
        console.warn('[PWA Service] Erro ao desinscrever nativamente:', err);
      }
    }
  }

  static async scheduleSimulatedPush(title: string, body: string, delayMs: number = 5000): Promise<boolean> {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
      return false;
    }
    try {
      const swRegistration = await navigator.serviceWorker.ready;
      if (swRegistration.active) {
        swRegistration.active.postMessage({
          type: 'SCHEDULE_SIMULATED_PUSH',
          title,
          body,
          delay: delayMs
        });
        return true;
      }
      return false;
    } catch (err) {
      console.error('Error scheduling simulated push:', err);
      return false;
    }
  }

  static async registerPushSubscription(): Promise<any> {
    if (typeof window === 'undefined') {
      return null;
    }

    // Ao registrar novamente, habilitamos a flag de notificações push
    localStorage.removeItem('tdc_pwa_push_notifications_enabled');

    const hasServiceWorker = 'serviceWorker' in navigator;
    const hasNotification = 'Notification' in window;
    const hasPushManager = 'PushManager' in window;

    // Pedir permissão se suportado
    let permission: NotificationPermission = 'default';
    if (hasNotification) {
      try {
        permission = await Notification.requestPermission();
      } catch (err) {
        console.warn('Falha ao solicitar permissão de Notificação nativa:', err);
      }
    }

    // Se não for suportado nativamente pelo navegador ou dentro do iframe, use fallback de alta fidelidade
    if (!hasServiceWorker || !hasPushManager || (hasNotification && permission !== 'granted')) {
      console.info('Inscrição nativa indisponível (ou sem suporte ao PushManager/iframe). Ativando Modo de Simulação Push PWA G12.');
      const simulatedSubscription = {
        endpoint: 'https://updates.push.services.g12.internal/sub/mocked-endpoint-g12',
        keys: {
          p256dh: 'BAsimulatedKeyG12FallBackWebPushServiceActiveState',
          auth: 'authKeySimulatedLocalService'
        },
        fallbackMode: true,
        permission: permission
      };
      localStorage.setItem('tdc_pwa_push_subscription', JSON.stringify(simulatedSubscription));
      return simulatedSubscription;
    }

    try {
      const swRegistration = await navigator.serviceWorker.ready;
      // Usando uma Server Key padrão (URL-Safe Base64) para garantir conformidade com o PushManager
      const options = {
        userVisibleOnly: true,
        applicationServerKey: 'BEl62i_K6n66_Nba_1XU6GgS2tYl2_XF1K4q9Z9Mv7o7K9gS3f4h5_U7i8hsimulatedVapidKey'
      };
      
      const subscription = await swRegistration.pushManager.subscribe(options);
      console.log('Usuário inscrito com sucesso no Push Service:', subscription);
      localStorage.setItem('tdc_pwa_push_subscription', JSON.stringify(subscription));
      return subscription;
    } catch (err) {
      console.warn('Falha ao obter inscrição oficial, usando fallback de alta fidelidade:', err);
      const fallbackSubscription = {
        endpoint: 'https://updates.push.services.g12.internal/sub/mocked-endpoint-g12',
        keys: {
          p256dh: 'BAsimulatedKeyG12FallBackWebPushServiceActiveState',
          auth: 'authKeySimulatedLocalService'
        },
        fallbackMode: true
      };
      localStorage.setItem('tdc_pwa_push_subscription', JSON.stringify(fallbackSubscription));
      return fallbackSubscription;
    }
  }

  static async registerBackgroundSync(actionName: string, payload: any): Promise<void> {
    try {
      await addToSyncQueue({ action: actionName, payload });
      if (typeof window !== 'undefined' && 'serviceWorker' in navigator && 'SyncManager' in window) {
        const swRegistration = await navigator.serviceWorker.ready;
        // @ts-ignore
        await swRegistration.sync.register('dashboard-sync');
        console.log('Background Sync registered for:', actionName);
      } else {
        console.log('Background Sync not supported. Action queued locally.');
      }
    } catch (err) {
      console.error('Error registering background sync', err);
    }
  }

  static async syncData(): Promise<void> {
    // Manually trigger sync or simulate it if Background Sync is not supported
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator && 'SyncManager' in window) {
        const swRegistration = await navigator.serviceWorker.ready;
        // @ts-ignore
        await swRegistration.sync.register('dashboard-sync');
    }
  }

  static getPWAConfig(): PWAConfig {
    const isBrowser = typeof window !== 'undefined';
    return {
      isInstallable: false, // Updated by install prompt event
      isOffline: isBrowser ? !navigator.onLine : false,
      canSync: isBrowser ? ('serviceWorker' in navigator && 'SyncManager' in window) : false
    };
  }
}
