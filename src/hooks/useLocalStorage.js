import { useState, useEffect } from 'react';

/**
 * Custom hook đồng bộ state với localStorage.
 * @param {string} key - Tên key trong localStorage
 * @param {*} initialValue - Giá trị khởi tạo mặc định
 * @returns {[*, Function]} Tuple [value, setValue]
 */
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const stored = localStorage.getItem(key);
      if (stored !== null) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.error(`Error reading localStorage key "${key}":`, e);
    }
    return initialValue;
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.error(`Error writing localStorage key "${key}":`, e);
    }
  }, [key, value]);

  return [value, setValue];
}

/**
 * Custom hook cho giá trị boolean trong localStorage.
 * @param {string} key - Tên key trong localStorage  
 * @param {boolean} initialValue - Giá trị khởi tạo mặc định
 * @returns {[boolean, Function]} Tuple [value, setValue]
 */
export function useLocalStorageBool(key, initialValue = false) {
  const [value, setValue] = useState(() => {
    try {
      const stored = localStorage.getItem(key);
      if (stored !== null) {
        return stored === 'true';
      }
    } catch (e) {
      console.error(`Error reading localStorage key "${key}":`, e);
    }
    return initialValue;
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, value.toString());
    } catch (e) {
      console.error(`Error writing localStorage key "${key}":`, e);
    }
  }, [key, value]);

  return [value, setValue];
}

/**
 * Custom hook cho giá trị string trong localStorage.
 * @param {string} key - Tên key trong localStorage  
 * @param {string} initialValue - Giá trị khởi tạo mặc định
 * @param {string[]} allowedValues - Danh sách giá trị hợp lệ (nếu có)
 * @returns {[string, Function]} Tuple [value, setValue]
 */
export function useLocalStorageString(key, initialValue = '', allowedValues = null) {
  const [value, setValue] = useState(() => {
    try {
      const stored = localStorage.getItem(key);
      if (stored !== null) {
        if (allowedValues && !allowedValues.includes(stored)) {
          return initialValue;
        }
        return stored;
      }
    } catch (e) {
      console.error(`Error reading localStorage key "${key}":`, e);
    }
    return initialValue;
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, value);
    } catch (e) {
      console.error(`Error writing localStorage key "${key}":`, e);
    }
  }, [key, value]);

  return [value, setValue];
}
