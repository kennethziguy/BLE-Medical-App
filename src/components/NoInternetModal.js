import React,{useState} from 'react'
import { View, Text,Modal,StyleSheet,SafeAreaView } from 'react-native'
import { update_internet_state } from '../redux/actions/AppState/actions';
import { connect } from 'react-redux';
import {scale} from 'react-native-size-matters'

 function NoInternetModal(props) {


       return( 
      <SafeAreaView style={{flex:1,}} >
         <Modal visible={!props.visible} style={styles.modal} 
       animationInTiming={1200} animationType="fade" transparent={true}
       presentationStyle="overFullScreen" statusBarTranslucent={false}
       >
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>No internet connection</Text>
           
          </View>
        </Modal>
      </SafeAreaView>
      )
}

const styles = StyleSheet.create({
    // ...
    modal: {
      // justifyContent: 'flex-end',
      // margin: 0,
      // backgroundColor:'rgba(52, 52, 52, 0.8)'
    },
    modalContainer: {
      backgroundColor: '#D90416',
      paddingHorizontal: scale(16),
      paddingTop: scale(10),
      paddingBottom: scale(10),
      alignItems: 'center',
      borderRadius:scale(6)

    },
    modalTitle: {
      fontSize: scale(22),
      fontWeight: '600',
      color:"white",
      paddingTop:scale(10)
    },
    
   
  });
  const mapStateToProps = state =>({
    hasInternet: state.appStateObject.hasInternet
  })
export default connect(mapStateToProps,{update_internet_state})(NoInternetModal)