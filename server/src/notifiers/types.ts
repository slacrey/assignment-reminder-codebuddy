export interface NotificationMessage {
  to: string;
  subject: string;
  body: string;
}

export interface Notifier {
  channel: string;
  send(message: NotificationMessage): Promise<boolean>;
}
