import './file-yang-tidak-ada';

export const buildObjectUrl = (file) => (file ? URL.createObjectURL(file) : null)
