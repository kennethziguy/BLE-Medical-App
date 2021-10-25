import moment from 'moment';
import { Platform } from 'react-native';
import RNFS from 'react-native-fs';
import Share from 'react-native-share'
import { uploadSnapshotData } from '../../apis/snapshot/snapshotAPI';
import { uploadSnapshotDataToDrive } from '../../apis/snapshot/snapshotDriveAPI';
import { store } from '../../redux';
import { SavedDataFile } from './SavedDataFile';
import { ShareDataCollector } from './ShareDataCollector';

const mainDirectory = RNFS.DocumentDirectoryPath + '/centre';

export async function snapSignalToFile() {
  let signal = ShareDataCollector.get_current_10_sec_data()

    const currentDay = new Date();
    const today =  moment(currentDay).format("MMMM DD,YYYY")
    const time = moment(currentDay).format('h_mm_ss')
 
 // create a path you want to write to
 // :warning: on iOS, you cannot write into `RNFS.MainBundlePath`,
 // but `RNFS.DocumentDirectoryPath` exists on both platforms and is writable
 var path = mainDirectory + `/${time}.txt`;
 
 await RNFS.mkdir(mainDirectory);
 // write the file
 const file =  await RNFS.writeFile(path, `${signal}`, 'utf8')

 //store the data in our database
 //  await uploadSnapshotData(store.getState().authRespObject.token,signal);

 //store the data in google drive
 await snap_ecg_to_drive(signal)

 return file;
  
}

 async function snap_ecg_to_drive(signal = []){
   //get sequence ID
  const sequenceID = ShareDataCollector.getSequenceID();
  //Create Folder name and username
  const {first_name,last_name} = store.getState().userDataStorageObject.userProfile;
  const folderName = `${first_name} ${last_name}__${sequenceID}`;
  const username = `${first_name} ${last_name}`

  console.log("first_name >>>>>>>>>>>>>>>>>>>>>>>>>>",folderName)

  //Get User's time
  const currentDay = new Date();
  const usersTime = moment(currentDay).format('MMMM DD,YYYY h:mm:ss a')

  //snapshot window of data
  const windSnapshot = "10 seconds";

 await uploadSnapshotDataToDrive(signal,folderName,username,usersTime,windSnapshot)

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

export async function shareDataFile(filepath,date,time){
  const message = `This data was collected on ${date} at ${time}`;

        const shareResponse = await Share.open({
            url:Platform.OS === "android"?`file://${filepath}`:filepath,
            title:message
        });
      
       return shareResponse.success
}

export async function deleteCurrentFile(filepath){
    return RNFS.unlink(filepath)
  .then(() => {
    console.log('FILE DELETED');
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
