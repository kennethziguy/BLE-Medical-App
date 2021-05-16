import {AreaOfService} from '../Utils/AreaOfService'

export class RemoteUserManagement{
    
    #firstname
    #lastname
    #location
    #profile_picture
    #hasRemoteUser
    #associationID

    constructor(remoteUser = {}){
       
        if(this.isObjectEmpty(remoteUser) === true ){
            this.#hasRemoteUser = false;
            this.#firstname = "";
            this.#lastname = "";
            this.#location = "";
            this.#profile_picture = ""
        }else{
            this.#hasRemoteUser = true;
             this.#associationID = remoteUser.ass_id
        this.#firstname = remoteUser.profile.first_name;
        this.#lastname = remoteUser.profile.last_name;
        this.#location = AreaOfService[remoteUser.profile.country] === undefined ? "":AreaOfService[remoteUser.profile.country];
        this.#profile_picture = remoteUser.profile_picture
        }
       
    }

    getRemoteUser_firstName(){
        return this.#firstname;
    }

    getRemoteUser_lastName(){
        return this.#lastname;
    }

    getRemoteUser_location(){
        return this.#location;
    }
    getRemoteUser_profile_picture(){
        return this.#profile_picture === undefined || this.#profile_picture.length === 0 ?require("../../assets/icons/dummy_profile_pic.png"):{uri:"data:image/png;base64," + this.#profile_picture}
        
    }
     isObjectEmpty(object = {}){
        for(var key in object) {
          if (object.hasOwnProperty(key)) {
              return false;
          }
        }
        return true;
      }

      hasRemoteUser(){
          return this.#hasRemoteUser;
      }
      getAssociationId(){
          return this.#associationID;
      }
}