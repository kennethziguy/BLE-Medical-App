import bcrypt from 'react-native-bcrypt'

export const preventTimingAttacks = (toBeHashed ,value)=>{
    preventTimingAttacks.prototype ={
        toBeHashed:String,
        value:String
    }
    var salt = bcrypt.genSaltSync(10);
    
    var hash =  bcrypt.hashSync(toBeHashed, salt);
   return bcrypt.compareSync(value, hash);
}

