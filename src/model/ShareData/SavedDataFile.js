import moment from 'moment';
import {ReadDirItem} from 'react-native-fs';

export class SavedDataFile{

    constructor(dirItem){
        
             this.date= dirItem.mtime;
             this.name = dirItem.name;
             this.filepath = dirItem.path
             this.size = dirItem.size
             this.isFile = dirItem.isFile()
       
    }

    getDateOfCreation(){
       return moment(this.date).format("MMMM DD,YYYY")
    }

    getTimeOfCreation(){
        return moment(this.date).format("h:mm:ss")   
    }

    getFilePath(){
        return this.filepath;
    }

    isObjectFile(){
        return this.isFile
    }

    getFileSize(){
        return this.size
    }
    getDateInTimestamp(){
        return this.date.getTime()/1000
    }
}