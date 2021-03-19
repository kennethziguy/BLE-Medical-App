import React,{useState} from 'react'
import { View, Text,ScrollView,TouchableOpacity,KeyboardAvoidingView } from 'react-native'
import { Input,Button } from 'react-native-elements';
import {BoxShadow} from 'react-native-shadow';
import CompanySignatureComponent from '../../components/CompanySignatureComponent'
import * as AuthAPI from '../../authentication/authentication'




export default function ForgotPasswordScreen() {
    
    const [email,setEmail] = useState('')
    const [currentPassword,setCurrentPssword] = useState('');
    const [currentPasswordSecure,setCurrentPasswordSecure] = useState(true);
    const [newPassword,setNewPssword] = useState('');
    const [newPasswordSecure,setNewPasswordSecure] = useState(true);
    const [repeatNewPassword,setRepeatNewPssword] = useState('');
    const [repeatPasswordSecure,setRepeatPasswordSecure] = useState(true);
    const [isLoading,setIsLoading] = useState(false)


    const shadowOpt = {
        width:304,
        height:47,
        color:"#000",
        border:3,
        radius:15,
        opacity:0.15,
        x:2,
        y:6,
        style:{marginVertical:5,
            alignSelf:"center",marginTop:15}


    }
    function validateEmail(email) {
        const re = /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
        return re.test(email);
      }

    return (
        <View style={{flex:1,backgroundColor:'#000000'}}>
            <KeyboardAvoidingView behavior="padding" enabled={true}>
            <ScrollView style={{marginTop:50,padding:5}}>
                <Text style={{color:"#8DC9AA",alignSelf:"center",fontSize:32}}>PASSWORD RESET</Text>
            <Input
                    placeholder="Email" 
                    label="Current credential"
                    labelStyle={{color:"#8DC9AA",fontSize:16,paddingBottom:5}}
                    inputStyle={{color:"black",height:42}}
                    onChangeText={(text)=>{
                        setEmail(text)
                    }}
                    containerStyle={{marginRight:2,marginLeft:2,marginTop:15}}
                    inputContainerStyle={{paddingLeft:10,borderWidth:1,borderColor:"#BDBDBD",borderRadius:10,backgroundColor:"white"}}
                    errorMessage={email.length === 0? "":validateEmail(email) === true ?"":"Invalid email address"}
                    errorStyle={{fontSize:16}}
                    />
            <Input
                    placeholder="Current Password" 
                    onChangeText={(text)=>{
                        setCurrentPssword(text)
                    }}
                    inputStyle={{color:"black",height:42}}
                    containerStyle={{marginRight:2,marginLeft:2,marginTop:-5}}
                    inputContainerStyle={{paddingLeft:10,borderWidth:1,borderColor:"#BDBDBD",borderRadius:10,backgroundColor:"white"}}
                    errorMessage={currentPassword.length === 0? "":currentPassword.length < 6? "password must be at least 6 characters":""}
                    errorStyle={{fontSize:16}}
                    rightIcon={
                        <TouchableOpacity onPress={()=>setCurrentPasswordSecure(!currentPasswordSecure)}>
                            <Text style={{fontSize:16,color:"#5DB075",paddingRight:16,}}>Show</Text>
                        </TouchableOpacity>
                    }
                    secureTextEntry={currentPasswordSecure}
                    />
                 <Input
                    placeholder="New Password" 
                    label="New Password"
                    labelStyle={{color:"#8DC9AA",fontSize:16,paddingBottom:5}}
                    inputStyle={{color:"black",height:42}}
                    onChangeText={(text)=>{
                        setNewPssword(text)
                    }}
                    containerStyle={{marginRight:2,marginLeft:2,marginTop:30}}
                    inputContainerStyle={{paddingLeft:10,borderWidth:1,borderColor:"#BDBDBD",borderRadius:10,backgroundColor:"white"}}
                    errorMessage={newPassword.length === 0? "":newPassword.length < 6 ?"password must be at least 6 characters":newPassword === repeatNewPassword?'':"password must match"}
                    errorStyle={{fontSize:16}}
                    rightIcon={
                        <TouchableOpacity onPress={()=>setNewPasswordSecure(!newPasswordSecure)}>
                            <Text style={{fontSize:16,color:"#5DB075",paddingRight:16,}}>Show</Text>
                        </TouchableOpacity>
                    }
                    secureTextEntry={newPasswordSecure}
                    />
                     <Input
                        placeholder="Repeat New Password" 
                        labelStyle={{color:"#8DC9AA",fontSize:16,paddingBottom:5}}
                        inputStyle={{color:"black",height:42}}
                        onChangeText={(text)=>{
                            setRepeatNewPssword(text)
                        }}
                    containerStyle={{marginRight:2,marginLeft:2}}
                    inputContainerStyle={{paddingLeft:10,borderWidth:1,borderColor:"#BDBDBD",borderRadius:10,backgroundColor:"white"}}
                    errorMessage={repeatNewPassword.length === 0? "":repeatNewPassword.length < 6 ?"password must be at least 6 characters":newPassword === repeatNewPassword?'':"password must match"}
                    errorStyle={{fontSize:16}}
                    rightIcon={
                        <TouchableOpacity onPress={()=>setRepeatPasswordSecure(!repeatPasswordSecure)}>
                            <Text style={{fontSize:16,color:"#5DB075",paddingRight:16,}}>Show</Text>
                        </TouchableOpacity>
                    }
                    secureTextEntry={repeatPasswordSecure}
                    />

                    <BoxShadow setting={shadowOpt}>
                        {/* <TouchableOpacity style={{backgroundColor:"#8DC9AA",width:311, height:52,borderRadius:100,elevation:200,alignItems:"center",justifyContent:'center',
                                    shadowColor:"#000",shadowOffset:{width:0,height:2},
                                        shadowOpacity:0.1,shadowRadius:2 ,elevation:2}} onPress={()=>{
                                            if(validateEmail(email) === true && currentPassword.length >= 6 
                                                && newPassword === repeatNewPassword 
                                                && newPassword.length >= 6 && repeatNewPassword.length >= 6){
                                                AuthAPI.changePassword({username:email,password:currentPassword,new_password:newPassword})
                                            }
                                        }}>
                            <Text style={{fontSize:18,textAlign:"center",
                                        textAlignVertical:"center"}}>Save</Text>
                        </TouchableOpacity> */}
                        <Button 
                        TouchableComponent={TouchableOpacity}
                        buttonStyle={{backgroundColor:"#8DC9AA",width:311, height:52,borderRadius:100,elevation:200,alignItems:"center",justifyContent:'center',
                        shadowColor:"#000",shadowOffset:{width:0,height:2},
                            shadowOpacity:0.1,shadowRadius:2 ,elevation:2}}
                                onPress={()=>{
                                                 if(validateEmail(email) === true && pssword.length >= 6){
                                                    if(validateEmail(email) === true && currentPassword.length >= 6 
                                                    && newPassword === repeatNewPassword 
                                                    && newPassword.length >= 6 && repeatNewPassword.length >= 6){

                                                    AuthAPI.changePassword({username:email,password:currentPassword,new_password:newPassword}).then((failedResponse)=>{
                                                        setIsLoading(failedResponse)
                                                    })
                                                    setIsLoading(true)
                                                  }
                                                    
                                                    
                                                 }
                                                     
                                            }}
                                title="Save"
                                titleStyle={{color:"black"}}
                                loading={isLoading}/>
                        
                    </BoxShadow>
                    <CompanySignatureComponent style={{marginTop:120}}/>
            </ScrollView>
            </KeyboardAvoidingView>
        </View>
    )
}
