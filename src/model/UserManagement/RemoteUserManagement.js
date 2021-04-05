
export class RemoteUserManagement{
    
    #firstname
    #lastname
    #location
    #profile_picture
    #hasRemoteUser

    constructor(remoteUser = {}){
        if(this.isObjectEmpty(remoteUser) === true ){
            this.#hasRemoteUser = false;
        }else{
            this.#hasRemoteUser = true;
        }
        this.#firstname = remoteUser.first_name;
        this.#lastname = remoteUser.last_name;
        this.#location = remoteUser.location;
        this.#profile_picture = remoteUser.profile_picture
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
        return this.#profile_picture;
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
}