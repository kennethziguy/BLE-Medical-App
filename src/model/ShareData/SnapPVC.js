import moment from 'moment';
import { Platform } from 'react-native';
import RNFS from 'react-native-fs';
import Share from 'react-native-share'
import { getSnapshotData, getSnapshotIDs, uploadSnapshotData } from '../../apis/snapshot/snapshotAPI';
import { uploadSnapshotDataToDrive } from '../../apis/snapshot/snapshotDriveAPI';
import { store } from '../../redux';
import { SavedDataFile } from './SavedDataFile';
import { ShareECGSnapshot } from './ShareECGSnapshot';
import { Snapshot } from './Snapshot';

const mainDirectory = RNFS.DocumentDirectoryPath + '/centre';

export async function snapSignalToFile() {
  let signal = ShareECGSnapshot.getInstance().get_current_10_sec_data()
  console.log('signal',signal)
    const currentDay = new Date();
    const today =  moment(currentDay).format("MMMM DD,YYYY")
    const time = moment(currentDay).format('h_mm_ss')
    const full_time = moment(currentDay).format('MMMM DD,YYYY hh:mm:ss a')
 
 // create a path you want to write to
 // :warning: on iOS, you cannot write into `RNFS.MainBundlePath`,
 // but `RNFS.DocumentDirectoryPath` exists on both platforms and is writable


 //store the data in our database
  await uploadSnapshotData(store.getState().authRespObject.token,signal,full_time);

 //store the data in google drive
 await snap_ecg_to_drive(signal)

  
}

 async function snap_ecg_to_drive(signal = []){
   //get sequence ID
  const sequenceID = ShareECGSnapshot.getInstance().getSequenceID();
  //Create Folder name and username
  const {first_name,last_name} = store.getState().userDataStorageObject.userProfile;
  const folderName = `${first_name} ${last_name}__${sequenceID}`;
  const username = `${first_name} ${last_name}`

  //Get User's time
  const currentDay = new Date();
  const usersTime = moment(currentDay).format('MMMM DD,YYYY h:mm:ss a')

  //snapshot window of data
  const windSnapshot = "10 seconds";

 await uploadSnapshotDataToDrive(signal,folderName,username,usersTime,windSnapshot)

}

export async function listSnapshots(){
  const snap_metadata = await getSnapshotIDs(store.getState().authRespObject.token);
  const snapList = []
  if(snap_metadata){
    for(const snap_id in snap_metadata){
        snapList.push(new Snapshot(snap_id,snap_metadata[`${snap_id}`].ingest_time))
    }
  }
  return snapList;
}

export async function listFiles(){

    await RNFS.mkdir(mainDirectory);
   const files =  await RNFS.readDir(mainDirectory);
   const filesInstances = files.map((v)=>{
       return new SavedDataFile(v)
   })
   console.log("filesInstances",filesInstances)
   return filesInstances.filter((v)=>{
     return v.isObjectFile()
   })
  
}

export async function shareDataFile(snapID,date){
 const data = await  readCurrentSnapshot(snapID);
 if(Array.isArray(data) && data.length > 0){
  const time = moment(date).format('MMMM_DD_YYYY_hh_mm_ss_a')
  var path = mainDirectory + `/${time}.txt`;
  
  await RNFS.mkdir(mainDirectory);
  // write the file
    await RNFS.writeFile(path, `${data}`, 'utf8')
   const message = `This data was collected on ${time}`;
 
         await Share.open({
             url:Platform.OS === "android"?`file://${path}`:path,
             title:message
         });
         await deleteCurrentFile(path)
 }

}

export async function deleteCurrentFile(filepath){
    return RNFS.unlink(filepath)
  .then(() => {
    console.log('FILE DELETED',filepath);
  })
  // `unlink` will throw an error, if the item to unlink does not exist
  .catch((err) => {
    console.log(err.message);
  });
}

export async function readCurrentFile(filepath){
  return RNFS.readFile(filepath).then((data) => {
     return data
   })
   // `unlink` will throw an error, if the item to unlink does not exist
   .catch((err) => {
     console.log(err.message);
   });
 
 }

 export async function readCurrentSnapshot(snapID){
    const data = await getSnapshotData(store.getState().authRespObject.token,snapID)

    return data
 }
