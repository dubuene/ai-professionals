import { storage, db } from '../firebase';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import {
  collection,
  addDoc,
  getDocs,
  getDoc,
  doc,
  updateDoc,
  deleteDoc,
  query,
  where,
  serverTimestamp,
} from 'firebase/firestore';

const RECORDS_COLLECTION = 'records';

// Upload image to Cloud Storage and return download URL
export async function uploadImage(file, recordId) {
  try {
    const imageRef = ref(storage, `records/${recordId}/${file.name}`);
    await uploadBytes(imageRef, file);
    const downloadURL = await getDownloadURL(imageRef);
    return downloadURL;
  } catch (error) {
    console.error('Error uploading image:', error);
    throw error;
  }
}

// Create a new record with image
export async function createRecord(recordData, imageFile) {
  try {
    const docRef = await addDoc(collection(db, RECORDS_COLLECTION), {
      ...recordData,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    // Upload image if provided
    if (imageFile) {
      const imageURL = await uploadImage(imageFile, docRef.id);
      await updateDoc(docRef, { imageURL });
    }

    return docRef.id;
  } catch (error) {
    console.error('Error creating record:', error);
    throw error;
  }
}

// Get all records
export async function getAllRecords() {
  try {
    const snapshot = await getDocs(collection(db, RECORDS_COLLECTION));
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
  } catch (error) {
    console.error('Error fetching records:', error);
    throw error;
  }
}

// Get a single record by ID
export async function getRecord(recordId) {
  try {
    const docRef = doc(db, RECORDS_COLLECTION, recordId);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      return {
        id: docSnap.id,
        ...docSnap.data(),
      };
    }
    return null;
  } catch (error) {
    console.error('Error fetching record:', error);
    throw error;
  }
}

// Update a record
export async function updateRecord(recordId, updates, newImageFile) {
  try {
    const docRef = doc(db, RECORDS_COLLECTION, recordId);

    // Upload new image if provided
    if (newImageFile) {
      const imageURL = await uploadImage(newImageFile, recordId);
      updates.imageURL = imageURL;
    }

    await updateDoc(docRef, {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.error('Error updating record:', error);
    throw error;
  }
}

// Delete a record and its image
export async function deleteRecord(recordId) {
  try {
    // Get the record to find image URL
    const record = await getRecord(recordId);

    // Delete image from storage if it exists
    if (record && record.imageURL) {
      try {
        const imageRef = ref(storage, `records/${recordId}`);
        await deleteObject(imageRef);
      } catch (error) {
        console.warn('Error deleting image:', error);
      }
    }

    // Delete document from Firestore
    await deleteDoc(doc(db, RECORDS_COLLECTION, recordId));
  } catch (error) {
    console.error('Error deleting record:', error);
    throw error;
  }
}

// Query records by a specific field
export async function queryRecords(field, value) {
  try {
    const q = query(
      collection(db, RECORDS_COLLECTION),
      where(field, '==', value)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
  } catch (error) {
    console.error('Error querying records:', error);
    throw error;
  }
}
