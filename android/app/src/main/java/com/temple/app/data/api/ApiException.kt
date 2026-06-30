package com.temple.app.data.api

class ApiException(val code: Int, message: String) : RuntimeException(message)
