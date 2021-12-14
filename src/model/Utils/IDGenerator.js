import ShortUniqueId from 'short-unique-id';

export const generateUniqueID = ()=>{
    const uid = new ShortUniqueId({ length: 10 });

    const uidWithTimestamp = uid.stamp(32);

    const result = `${uid()}${uidWithTimestamp}`

    return result
}