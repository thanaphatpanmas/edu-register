import { Trash2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface DialogDeleteCartProps {
  isOpen: boolean;
  onClose: () => void;
  onDeleteConfirm: () => void;
}

export function DialogDeleteCart({
  isOpen,
  onClose,
  onDeleteConfirm,
}: DialogDeleteCartProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className='p-8 bg-white rounded-lg shadow-xl max-w-lg'>
        <DialogHeader>
          <DialogTitle className='flex items-center justify-center'>
            <Trash2 className='w-16 h-16 mb-2 text-red-600 transition-all duration-200 ease-in-out hover:scale-110 hover:text-red-700' />
          </DialogTitle>
          <DialogDescription className='flex items-center flex-col text-sm text-gray-600 mt-2 px-4 rounded-lg'>
            <span className='text-center text-lg text-gray-700'>
              การกระทำนี้ไม่สามารถย้อนกลับได้ <br />
              <span className='text-red-600 font-semibold'>
                รายการนี้จะถูกลบทั้งรายการ
              </span>{' '}
              <br />
              และไม่สามารถกู้คืนได้
            </span>
          </DialogDescription>
        </DialogHeader>

        <DialogFooter className='flex flex-row ml-auto mt-2'>
          <Button
            type='button'
            variant='default'
            className='mr-5 bg-red-500 hover:bg-red-600 text-white transition-all duration-200 ease-in-out'
            onClick={() => {
              onClose();
              onDeleteConfirm();
            }}
          >
            ยืนยันการลบ
          </Button>
          <Button
            type='button'
            variant='outline'
            className='text-red-500 border-red-500 hover:bg-red-100 hover:text-red-600 transition-all duration-200 ease-in-out'
            onClick={onClose}
          >
            ยกเลิก
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
