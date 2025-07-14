/* eslint-disable no-console */
import { showLogger } from '@/constant/env';

/**
 * A logger function that will only log in development
 * @param object - The object to log
 * @param comment - Optional comment to include with the log
 * @param level - The log level (default: 'info')
 */
export default function logger(
  object: unknown, // สามารถรับค่าที่เป็นประเภทใดก็ได้
  comment?: string, // คอมเมนต์ที่สามารถใส่หรือไม่ใส่ก็ได้
  level: 'info' | 'warn' | 'error' = 'info', // ระบุประเภท log ระดับ 'info', 'warn', หรือ 'error'
): void {
  if (!showLogger) return;

  const logPrefix = '%c ============== INFO LOG \n';
  const logStyle = 'color: #22D3EE';
  const currentPath =
    typeof window !== 'undefined' ? window?.location.pathname : 'N/A';

  const logMessage = `${currentPath}\n============ LOG MESSAGE \n${
    comment ?? ''
  }\n`;

  switch (level) {
    case 'warn':
      console.warn(logPrefix, logStyle, logMessage, object);
      break;
    case 'error':
      console.error(logPrefix, logStyle, logMessage, object);
      break;
    default:
      console.info(logPrefix, logStyle, logMessage, object);
      break;
  }
}

/* ตัวอย่างการใช้งาน:
  logger({ key: value }, 'This is an info log');
  logger({ key: warning }, 'This is a warning log', level: 'warn');
  logger({ key:  }, 'This is an error log', level: 'error');
*/
