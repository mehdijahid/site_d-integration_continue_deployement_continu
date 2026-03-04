<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('composant_framework', function (Blueprint $table) {
            $table->id();
            $table->foreignId('composant_id')->nullable()->constrained('composants')->onDelete('cascade');
            $table->foreignId('framework_id')->nullable()->constrained('frameworks')->onDelete('cascade');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('composant_framework');
    }
};
