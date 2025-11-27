// User service to handle user document creation and management
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { User } from 'firebase/auth';
import { db } from '@/lib/firebase';

export class UserService {
  /**
   * Ensures a user document exists in Firestore
   * Creates one if it doesn't exist
   */
  static async ensureUserDocument(user: User): Promise<void> {
    try {
      const userDocRef = doc(db, 'users', user.uid);
      const userDoc = await getDoc(userDocRef);
      
      if (!userDoc.exists()) {
        console.log('Creating user document for:', user.email);
        
        const userData = {
          userId: user.uid,
          name: user.displayName || '',
          email: user.email || '',
          businessName: '',
          createdAt: new Date().toISOString(),
          provider: user.providerData[0]?.providerId || 'unknown',
          emailVerified: user.emailVerified,
          lastLoginAt: new Date().toISOString(),
        };
        
        await setDoc(userDocRef, userData);
        console.log('User document created successfully');
      } else {
        // Update last login time
        await setDoc(userDocRef, {
          lastLoginAt: new Date().toISOString(),
        }, { merge: true });
      }
    } catch (error) {
      console.error('Error ensuring user document:', error);
      throw error;
    }
  }

  /**
   * Gets user document data
   */
  static async getUserDocument(userId: string) {
    try {
      const userDocRef = doc(db, 'users', userId);
      const userDoc = await getDoc(userDocRef);
      
      if (userDoc.exists()) {
        return userDoc.data();
      }
      return null;
    } catch (error) {
      console.error('Error getting user document:', error);
      throw error;
    }
  }

  /**
   * Updates user document
   */
  static async updateUserDocument(userId: string, data: any) {
    try {
      const userDocRef = doc(db, 'users', userId);
      await setDoc(userDocRef, {
        ...data,
        updatedAt: new Date().toISOString(),
      }, { merge: true });
    } catch (error) {
      console.error('Error updating user document:', error);
      throw error;
    }
  }
}

export default UserService;
