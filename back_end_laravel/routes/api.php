
<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\ProjectController;
use App\Http\Controllers\AuthentificationController;

Route::get('/projects/form-data', [ProjectController::class, 'getFormData']);
Route::post('/projects', [ProjectController::class, 'store']);
Route::post('/login', [AuthentificationController::class, 'login']);
Route::post('/register', [AuthentificationController::class, 'register']);
Route::get('/test', function () {
    return response()->json("hello");
});
