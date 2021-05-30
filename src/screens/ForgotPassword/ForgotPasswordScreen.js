import React,{useState,useEffect} from 'react'
import { View, Text,ScrollView,TouchableOpacity,KeyboardAvoidingView } from 'react-native'
import { Input,Button } from 'react-native-elements';
import {BoxShadow} from 'react-native-shadow';
import CompanySignatureComponent from '../../components/CompanySignatureComponent'
import * as AuthAPI from '../../apis/authentication/authentication'
import { update_internet_state } from '../../redux/actions/AppState/actions';
import NoInternetModal from '../../components/NoInternetModal';
import {connect} from 'react-redux'
import Toast,{BaseToast} from 'react-native-toast-message';
import {validateEmail} from '../../model/Utils/validators'
import { scale } from 'react-native-size-matters';
import { SafeAreaView } from 'react-native';
import CentreAIBack from '../../components/CentreAIBack';
import { Pressable } from 'react-native';
import { Image } from 'react-native';

function ForgotPasswordScreen(props) {
    
    const [email,setEmail] = useState('')
    const [currentPassword,setCurrentPssword] = useState('');
    const [currentPasswordSecure,setCurrentPasswordSecure] = useState(true);
    const [newPassword,setNewPssword] = useState('');
    const [newPasswordSecure,setNewPasswordSecure] = useState(true);
    const [repeatNewPassword,setRepeatNewPssword] = useState('');
    const [repeatPasswordSecure,setRepeatPasswordSecure] = useState(true);
    const [isLoading,setIsLoading] = useState(false)
    const [noInternetConnection,setNoInternetConnection] = useState(!props.hasInternet)
    const [emailFocus,setEmailFocus] = useState(true);


   

    let currentPassInputRef = null;
    let newPassInputRef = null;
    let repeatNewPassInputRef = null;

    const shadowOpt = {
        width:scale(304),
        height:scale(47),
        color:"#000",
        border:scale(3),
        radius:scale(15),
        opacity:0.15,
        x:2,
        y:6,
        style:{marginVertical:scale(5),
            alignSelf:"center",marginTop:scale(15)}


    }
    const toastConfig = {
   
        error: ({ text1,text2, props, ...rest }) => (
          <BaseToast
            {...rest}
            style={props.style}
            contentContainerStyle={{ paddingHorizontal: scale(15) }}
            text1Style={{
              fontSize: scale(15),
              fontWeight: '400'
            }}
            text1={text1}
            text2={text2}
          />
        ),
        success:({ text1,text2, props, ...rest }) => (
            <BaseToast
              {...rest}
              style={props.style}
              contentContainerStyle={{ paddingHorizontal: scale(15) }}
              text1Style={{
                fontSize: scale(15),
                fontWeight: '400'
              }}
              text1={text1}
              text2={text2}
            />
          )
      
      };
    
      function setUserPassword(){
        if(validateEmail(email) === true && currentPassword.length >= 6 
        && newPassword === repeatNewPassword 
        && newPassword.length >= 6 && repeatNewPassword.length >= 6){
            
        AuthAPI.changePassword({username:email,password:currentPassword,new_password:newPassword}).then((response)=>{
            
            if(response === true){
                Toast.show({
                    type:"success",
                    text1:"Password reset was successful",
                    autoHide:true,
                    props:{
                        style:{
                            position:"absolute",top:scale(40),borderLeftColor:'green'
                        }
                    }
                })
            }else{
                Toast.show({
                    type:"error",
                    text1:"Password reset failed",
                    autoHide:true,
                    props:{
                        style:{
                            position:"absolute",top:scale(40),borderLeftColor:'red'
                        }
                    }
                })
            }
            setIsLoading(false);
            
        }).catch((err)=>{
            Toast.show({
                type:"error",
                text1:"Password reset failed",
                autoHide:true,
                props:{
                    style:{
                        position:"absolute",top:scale(40),borderLeftColor:'red'
                    }
                }
            })
            setIsLoading(false)
        })
        setIsLoading(true);
      }
      }

    return (
        <View style={{flex:1,backgroundColor:'#000000'}}>
            <SafeAreaView style={{flex:1}}>
            <KeyboardAvoidingView behavior="height" enabled={true}>
            <ScrollView style={{marginTop:scale(5),padding:scale(5)}}>
                <View style={{flexDirection:'row'}}>
                <Pressable style={{alignSelf:"center",marginLeft:scale(20),marginTop:scale(2),width:scale(50),height:scale(50),zIndex:1}}  onPressOut={()=>props.navigation.goBack()}>
            <Image style={{width:'60%',height:'60%',alignSelf:"center",marginTop:'10%'}} source={require("../../assets/icons/left-arrow.png")}/>
        </Pressable>
                <Text style={{color:"#8DC9AA",alignSelf:"flex-start",marginTop:scale(5),fontSize:scale(28)}}>PASSWORD RESET</Text>

                </View>
                
            <Input
                    placeholder="Email" 
                    label="Current credential"
                    labelStyle={{color:"#8DC9AA",fontSize:scale(16),paddingBottom:scale(5)}}
                    inputStyle={{color:"black",height:scale(42)}}
                    onChangeText={(text)=>{
                        setEmail(text)
                    }}
                    containerStyle={{marginRight:scale(2),marginLeft:scale(2),marginTop:scale(15)}}
                    inputContainerStyle={{paddingLeft:scale(10),borderWidth:1,borderColor:"#BDBDBD",borderRadius:scale(10),backgroundColor:"white"}}
                    errorMessage={email.length === 0? "":validateEmail(email) === true ?"":"Invalid email address"}
                    errorStyle={{fontSize:scale(12)}}
                    autoFocus={emailFocus}
                    autoCapitalize="words"
                    autoCorrect={false}
                    keyboardType="email-address"
                    returnKeyType="next" 
                    blurOnSubmit={false}
                    onSubmitEditing={()=>{
                        currentPassInputRef.focus()
                        setEmailFocus(false)
                    }}
                    />
            <Input
                    placeholder="Current Password" 
                    onChangeText={(text)=>{
                        setCurrentPssword(text)
                    }}
                    inputStyle={{color:"black",height:scale(42)}}
                    containerStyle={{marginRight:scale(2),marginLeft:scale(2),marginTop:scale(-5)}}
                    inputContainerStyle={{paddingLeft:scale(10),borderWidth:1,borderColor:"#BDBDBD",borderRadius:scale(10),backgroundColor:"white"}}
                    errorMessage={currentPassword.length === 0? "":currentPassword.length < 6? "password must be at least 6 characters":""}
                    errorStyle={{fontSize:scale(12)}}
                    rightIcon={
                        <TouchableOpacity onPress={()=>setCurrentPasswordSecure(!currentPasswordSecure)}>
                            <Text style={{fontSize:scale(16),color:"#5DB075",paddingRight:scale(16),}}>Show</Text>
                        </TouchableOpacity>
                    }
                    secureTextEntry={currentPasswordSecure}
                    ref={(input)=>currentPassInputRef = input}
                    returnKeyType="next" 
                    blurOnSubmit={false}
                    onSubmitEditing={()=>{
                        newPassInputRef.focus()
                    }}
                    />
                 <Input
                    placeholder="New Password" 
                    label="New Password"
                    labelStyle={{color:"#8DC9AA",fontSize:scale(16),paddingBottom:scale(5)}}
                    inputStyle={{color:"black",height:scale(42)}}
                    onChangeText={(text)=>{
                        setNewPssword(text)
                    }}
                    containerStyle={{marginRight:scale(2),marginLeft:scale(2),marginTop:scale(30)}}
                    inputContainerStyle={{paddingLeft:scale(10),borderWidth:1,borderColor:"#BDBDBD",borderRadius:scale(10),backgroundColor:"white"}}
                    errorMessage={newPassword.length === 0? "":newPassword.length < 6 ?"password must be at least 6 characters":newPassword === repeatNewPassword?'':"password must match"}
                    errorStyle={{fontSize:scale(12)}}
                    rightIcon={
                        <TouchableOpacity onPress={()=>setNewPasswordSecure(!newPasswordSecure)}>
                            <Text style={{fontSize:scale(16),color:"#5DB075",paddingRight:scale(16),}}>Show</Text>
                        </TouchableOpacity>
                    }
                    secureTextEntry={newPasswordSecure}
                    ref={(input)=>newPassInputRef = input}
                    returnKeyType="next" 
                    blurOnSubmit={false}
                    onSubmitEditing={()=>{
                        repeatNewPassInputRef.focus()
                    }}
                    />
                     <Input
                        placeholder="Repeat New Password" 
                        labelStyle={{color:"#8DC9AA",fontSize:scale(16),paddingBottom:scale(5)}}
                        inputStyle={{color:"black",height:scale(42)}}
                        onChangeText={(text)=>{
                            setRepeatNewPssword(text)
                        }}
                    containerStyle={{marginRight:scale(2),marginLeft:scale(2)}}
                    inputContainerStyle={{paddingLeft:scale(10),borderWidth:1,borderColor:"#BDBDBD",borderRadius:scale(10),backgroundColor:"white"}}
                    errorMessage={repeatNewPassword.length === 0? "":repeatNewPassword.length < 6 ?"password must be at least 6 characters":newPassword === repeatNewPassword?'':"password must match"}
                    errorStyle={{fontSize:scale(12)}}
                    rightIcon={
                        <TouchableOpacity onPress={()=>setRepeatPasswordSecure(!repeatPasswordSecure)}>
                            <Text style={{fontSize:scale(16),color:"#5DB075",paddingRight:scale(16),}}>Show</Text>
                        </TouchableOpacity>
                    }
                    secureTextEntry={repeatPasswordSecure}
                    ref={(input)=>repeatNewPassInputRef = input}
                    returnKeyType="done" 
                    blurOnSubmit={true}
                    onSubmitEditing={()=>{
                        setUserPassword()
                    }}
                    />

                    <BoxShadow setting={shadowOpt}>
                        <Button 
                        TouchableComponent={TouchableOpacity}
                        buttonStyle={{backgroundColor:"#8DC9AA",width:scale(311), height:scale(52),borderRadius:scale(100),elevation:scale(200),alignItems:"center",justifyContent:'center',
                        shadowColor:"#000",shadowOffset:{width:0,height:scale(2)},
                            shadowOpacity:0.1,shadowRadius:scale(2) ,elevation:scale(2)}}
                                onPress={()=>{ setUserPassword()}}
                                title="Save"
                                titleStyle={{color:"black"}}
                                loading={isLoading}/>
                        
                    </BoxShadow>
            </ScrollView>
            </KeyboardAvoidingView>
            <NoInternetModal visible={props.hasInternet}/> 
            <Toast ref={(ref) => Toast.setRef(ref)} style={{backgroundColor:"black",position:"absolute",bottom:scale(500)}} 
                    config={toastConfig}/>
            </SafeAreaView>
        </View>
    )
}

const mapStateToProps  = state =>({
    hasInternet: state.appStateObject.hasInternet

  })
export default connect(mapStateToProps,{update_internet_state})(ForgotPasswordScreen);